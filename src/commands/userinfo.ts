import { SlashCommandBuilder, ChatInputCommandInteraction, GuildMember, EmbedBuilder, PermissionFlagsBits } from "discord.js";
import { db } from "../db";

export const data = new SlashCommandBuilder()
    .setName("userinfo")
    .setDescription("View information about a member")
    .setDefaultMemberPermissions(PermissionFlagsBits.SendMessages)
    .addUserOption(option =>
        option.setName("target")
            .setDescription("The member to view")
            .setRequired(false)
    );

export async function execute(interaction: ChatInputCommandInteraction) {
    await interaction.deferReply();

    const target = (interaction.options.getMember("target") ?? interaction.member) as GuildMember;

    if (!target) {
        return interaction.editReply({ content: "Member not found." });
    }

    // Get warning count
    const { rows: warningRows } = await db.query(
        `SELECT COUNT(*) as count FROM warnings WHERE discord_id = $1 AND guild_id = $2`,
        [target.user.id, interaction.guildId]
    );

    // Get mod action count
    const { rows: actionRows } = await db.query(
        `SELECT action_type, COUNT(*) as count FROM mod_actions
     WHERE target_id = $1 AND guild_id = $2
     GROUP BY action_type`,
        [target.user.id, interaction.guildId]
    );

    const warningCount = Number(warningRows[0].count);
    const actionSummary = actionRows.length > 0
        ? actionRows.map(r => `${r.action_type}: ${r.count}`).join(", ")
        : "None";

    const roles = target.roles.cache
        .filter(r => r.name !== "@everyone")
        .sort((a, b) => b.position - a.position)
        .map(r => `<@&${r.id}>`)
        .join(", ") || "None";

    const embed = new EmbedBuilder()
        .setColor(target.displayHexColor ?? "Blurple")
        .setTitle(`${target.user.tag}`)
        .setThumbnail(target.user.displayAvatarURL({ size: 128 }))
        .addFields(
            { name: "ID", value: target.user.id, inline: true },
            { name: "Nickname", value: target.nickname ?? "None", inline: true },
            { name: "Account Created", value: `<t:${Math.floor(target.user.createdTimestamp / 1000)}:R>`, inline: true },
            { name: "Joined Server", value: `<t:${Math.floor(target.joinedTimestamp! / 1000)}:R>`, inline: true },
            { name: "Warnings", value: `${warningCount}`, inline: true },
            { name: "Mod Actions", value: actionSummary, inline: true },
            { name: "Roles", value: roles },
        )
        .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
}