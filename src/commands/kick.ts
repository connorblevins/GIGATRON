import { SlashCommandBuilder, ChatInputCommandInteraction, GuildMember, EmbedBuilder, PermissionFlagsBits } from "discord.js";
import { db } from "../db";
import { postModLog } from "../services/modLogService";

export const data = new SlashCommandBuilder()
    .setName("kick")
    .setDescription("Kick a member from the server")
    .addUserOption(option =>
        option.setName("target")
            .setDescription("The member to kick")
            .setRequired(true)
    )
    .addStringOption(option =>
        option.setName("reason")
            .setDescription("Reason for the kick")
            .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers);

export async function execute(interaction: ChatInputCommandInteraction) {
    const target = interaction.options.getMember("target") as GuildMember;
    const reason = interaction.options.getString("reason") ?? "No reason provided";

    // Guard checks first, before deferring
    if (!target) {
        return interaction.reply({ content: "Member not found.", ephemeral: true });
    }

    if (target.user.bot) {
        return interaction.reply({ content: "You cannot kick a bot.", ephemeral: true });
    }

    if (target.id === interaction.user.id) {
        return interaction.reply({ content: "You cannot kick yourself.", ephemeral: true });
    }

    if (!target.kickable) {
        return interaction.reply({ content: "I cannot kick this member.", ephemeral: true });
    }

    // Only defer once we know we're actually going to do the work
    await interaction.deferReply();

    try {
        await target.send(`You have been kicked from **${interaction.guild?.name}** for: ${reason}`);
    } catch {
        // User has DMs disabled, ignore
    }

    await target.kick(reason);

    await db.query(
        `INSERT INTO mod_actions (action_type, target_id, moderator_id, guild_id, reason)
     VALUES ('kick', $1, $2, $3, $4)`,
        [target.user.id, interaction.user.id, interaction.guildId, reason]
    );

    const embed = new EmbedBuilder()
        .setColor("Orange")
        .setTitle("Member Kicked")
        .addFields(
            { name: "Member", value: `${target.user.tag}`, inline: true },
            { name: "Moderator", value: `${interaction.user.tag}`, inline: true },
            { name: "Reason", value: reason }
        )
        .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
    await postModLog(interaction.client, interaction.guildId!, embed);
}