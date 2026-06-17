import { SlashCommandBuilder, ChatInputCommandInteraction, GuildMember, EmbedBuilder, PermissionFlagsBits } from "discord.js";
import { db } from "../db";
import { postModLog } from "../services/modLogService";

export const data = new SlashCommandBuilder()
    .setName("timeout")
    .setDescription("Timeout a member")
    .addUserOption(option =>
        option.setName("target")
            .setDescription("The member to timeout")
            .setRequired(true)
    )
    .addIntegerOption(option =>
        option.setName("duration")
            .setDescription("Duration in minutes")
            .setRequired(true)
            .setMinValue(1)
            .setMaxValue(40320) // 28 days, Discord's max
    )
    .addStringOption(option =>
        option.setName("reason")
            .setDescription("Reason for the timeout")
            .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers);

export async function execute(interaction: ChatInputCommandInteraction) {
    const target = interaction.options.getMember("target") as GuildMember;
    const duration = interaction.options.getInteger("duration", true);
    const reason = interaction.options.getString("reason") ?? "No reason provided";

    if (!target) {
        return interaction.reply({ content: "Member not found.", ephemeral: true });
    }

    if (target.user.bot) {
        return interaction.reply({ content: "You cannot timeout a bot.", ephemeral: true });
    }

    if (target.id === interaction.user.id) {
        return interaction.reply({ content: "You cannot timeout yourself.", ephemeral: true });
    }

    if (!target.moderatable) {
        return interaction.reply({ content: "I cannot timeout this member. They may have a higher role than me.", ephemeral: true });
    }

    await interaction.deferReply();

    const durationMs = duration * 60 * 1000;
    const expiresAt = new Date(Date.now() + durationMs);

    await target.timeout(durationMs, reason);

    try {
        await target.send(`You have been timed out in **${interaction.guild?.name}** for ${duration} minute(s) for: ${reason}`);
    } catch {
        // User has DMs disabled, ignore
    }

    await db.query(
        `INSERT INTO mod_actions (action_type, target_id, moderator_id, guild_id, reason)
     VALUES ('timeout', $1, $2, $3, $4)`,
        [target.user.id, interaction.user.id, interaction.guildId, reason]
    );

    const embed = new EmbedBuilder()
        .setColor("Orange")
        .setTitle("Member Timed Out")
        .addFields(
            { name: "Member", value: `${target.user.tag}`, inline: true },
            { name: "Moderator", value: `${interaction.user.tag}`, inline: true },
            { name: "Duration", value: `${duration} minute(s)`, inline: true },
            { name: "Expires", value: `<t:${Math.floor(expiresAt.getTime() / 1000)}:R>`, inline: true },
            { name: "Reason", value: reason }
        )
        .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
    await postModLog(interaction.client, interaction.guildId!, embed);
}