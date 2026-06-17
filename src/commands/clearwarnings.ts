import { SlashCommandBuilder, ChatInputCommandInteraction, GuildMember, EmbedBuilder, PermissionFlagsBits } from "discord.js";
import { db } from "../db";
import { postModLog } from "../services/modLogService";

export const data = new SlashCommandBuilder()
    .setName("clearwarnings")
    .setDescription("Clear all warnings for a member")
    .addUserOption(option =>
        option.setName("target")
            .setDescription("The member to clear warnings for")
            .setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers);

export async function execute(interaction: ChatInputCommandInteraction) {
    const target = interaction.options.getMember("target") as GuildMember;

    if (!target) {
        return interaction.reply({ content: "Member not found.", ephemeral: true });
    }

    const { rowCount } = await db.query(
        `DELETE FROM warnings WHERE discord_id = $1 AND guild_id = $2`,
        [target.user.id, interaction.guildId]
    );

    const embed = new EmbedBuilder()
        .setColor("Green")
        .setTitle("Sins have been absolved.")
        .addFields(
            { name: "Member", value: `${target.user.tag}`, inline: true },
            { name: "Moderator", value: `${interaction.user.tag}`, inline: true },
            { name: "Warnings Removed", value: `${rowCount}`, inline: true }
        )
        .setTimestamp();

    await interaction.reply({ embeds: [embed] });
    await postModLog(interaction.client, interaction.guildId!, embed);
}