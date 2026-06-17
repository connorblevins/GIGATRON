import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder, PermissionFlagsBits } from "discord.js";
import { db } from "../db";
import { postModLog } from "../services/modLogService";

export const data = new SlashCommandBuilder()
    .setName("unban")
    .setDescription("Unban a user by their Discord ID")
    .addStringOption(option =>
        option.setName("userid")
            .setDescription("The Discord ID of the user to unban")
            .setRequired(true)
    )
    .addStringOption(option =>
        option.setName("reason")
            .setDescription("Reason for the unban")
            .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers);

export async function execute(interaction: ChatInputCommandInteraction) {
    const userId = interaction.options.getString("userid", true);
    const reason = interaction.options.getString("reason") ?? "No reason provided";

    try {
        await interaction.guild?.bans.remove(userId, reason);
    } catch {
        return interaction.reply({ content: "Could not unban that user. They may not be banned or the ID is invalid.", ephemeral: true });
    }

    await db.query(
        `INSERT INTO mod_actions (action_type, target_id, moderator_id, guild_id, reason)
     VALUES ('unban', $1, $2, $3, $4)`,
        [userId, interaction.user.id, interaction.guildId, reason]
    );

    const embed = new EmbedBuilder()
        .setColor("Green")
        .setTitle("User Unbanned")
        .addFields(
            { name: "User ID", value: userId, inline: true },
            { name: "Moderator", value: `${interaction.user.tag}`, inline: true },
            { name: "Reason", value: reason }
        )
        .setTimestamp();

    await interaction.reply({ embeds: [embed] });
    await postModLog(interaction.client, interaction.guildId!, embed);
}