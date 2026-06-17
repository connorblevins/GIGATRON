import { SlashCommandBuilder, ChatInputCommandInteraction, GuildMember, EmbedBuilder, PermissionFlagsBits } from "discord.js";
import { db } from "../db";
import { postModLog } from "../services/modLogService";

export const data = new SlashCommandBuilder()
  .setName("removewarning")
  .setDescription("Remove a specific warning from a member")
  .addUserOption(option =>
    option.setName("target")
      .setDescription("The member to remove a warning from")
      .setRequired(true)
  )
  .addIntegerOption(option =>
    option.setName("number")
      .setDescription("Warning number to remove (use /warnings to see the list)")
      .setRequired(true)
      .setMinValue(1)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers);

export async function execute(interaction: ChatInputCommandInteraction) {
  await interaction.deferReply({ ephemeral: true });

  const target = interaction.options.getMember("target") as GuildMember;
  const number = interaction.options.getInteger("number", true);

  if (!target) {
    return interaction.editReply({ content: "Member not found." });
  }

  // Fetch warnings in same order as /warnings command
  const { rows } = await db.query(
    `SELECT id, reason FROM warnings
     WHERE discord_id = $1 AND guild_id = $2
     ORDER BY created_at DESC`,
    [target.user.id, interaction.guildId]
  );

  if (rows.length === 0) {
    return interaction.editReply({ content: `${target.user.tag} has no warnings.` });
  }

  const warning = rows[number - 1];

  if (!warning) {
    return interaction.editReply({ content: `Warning #${number} does not exist. ${target.user.tag} only has ${rows.length} warning(s).` });
  }

  await db.query(`DELETE FROM warnings WHERE id = $1`, [warning.id]);

  const embed = new EmbedBuilder()
    .setColor("Green")
    .setTitle("Warning Removed")
    .addFields(
      { name: "Member", value: `${target.user.tag}`, inline: true },
      { name: "Moderator", value: `${interaction.user.tag}`, inline: true },
      { name: "Removed Warning", value: warning.reason }
    )
    .setTimestamp();

  await interaction.editReply({ embeds: [embed] });
  await postModLog(interaction.client, interaction.guildId!, embed);
}