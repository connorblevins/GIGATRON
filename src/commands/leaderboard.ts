import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder, PermissionFlagsBits } from "discord.js";
import { db } from "../db";

export const data = new SlashCommandBuilder()
    .setName("leaderboard")
    .setDefaultMemberPermissions(PermissionFlagsBits.SendMessages)
    .setDescription("View the points leaderboard for this server");

export async function execute(interaction: ChatInputCommandInteraction) {
    await interaction.deferReply();

    const { rows } = await db.query(
        `SELECT discord_id, points FROM points
     WHERE guild_id = $1
     ORDER BY points DESC
     LIMIT 10`,
        [interaction.guildId]
    );

    if (rows.length === 0) {
        return interaction.editReply({ content: "No one has any points yet!" });
    }

    const medals = ["🥇", "🥈", "🥉"];

    const board = rows.map((r, i) =>
        `${medals[i] ?? `**${i + 1}.**`} <@${r.discord_id}> — **${r.points}** points`
    ).join("\n");

    const embed = new EmbedBuilder()
        .setColor("Gold")
        .setTitle("Leaderboard")
        .setDescription(board)
        .setFooter({ text: "Top 10 members" })
        .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
}