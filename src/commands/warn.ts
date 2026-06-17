import { SlashCommandBuilder, ChatInputCommandInteraction, GuildMember, EmbedBuilder, PermissionFlagsBits } from "discord.js";
import { db } from "../db";
import { postModLog } from "../services/modLogService";


export const data = new SlashCommandBuilder()
  .setName("warn")
  .setDescription("Warn a member")
  .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
  .addUserOption(option =>
    option.setName("target")
      .setDescription("The member to warn")
      .setRequired(true)
  )
  .addStringOption(option =>
    option.setName("reason")
      .setDescription("Reason for the warning")
      .setRequired(true)
  );

export async function execute(interaction: ChatInputCommandInteraction) {

  const target = interaction.options.getMember("target") as GuildMember;
  const reason = interaction.options.getString("reason", true);
  const moderator = interaction.member as GuildMember;

  if (!target) {
    return interaction.reply({ content: "Member not found.", ephemeral: true });
  }

  if (target.user.bot) {
    return interaction.reply({ content: "You cannot warn a bot.", ephemeral: true });
  }

  if (target.id === interaction.user.id) {
    return interaction.reply({ content: "You cannot warn yourself.", ephemeral: true });
  }

  await interaction.deferReply();

  // Insert warning
  await db.query(
    `INSERT INTO warnings (discord_id, guild_id, moderator_id, reason)
     VALUES ($1, $2, $3, $4)`,
    [target.user.id, interaction.guildId, moderator.id, reason]
  );

  // Get total warning count for this user in this guild
  const { rows } = await db.query(
    `SELECT COUNT(*) as count FROM warnings WHERE discord_id = $1 AND guild_id = $2`,
    [target.user.id, interaction.guildId]
  );
  const warningCount = Number(rows[0].count);

  // Get guild warning threshold
  const config = await db.query(
    `SELECT warning_threshold FROM guild_config WHERE guild_id = $1`,
    [interaction.guildId]
  );
  const threshold = config.rows[0]?.warning_threshold ?? 3;

  // Build response embed
  const embed = new EmbedBuilder()
    .setColor("Yellow")
    .setTitle("Warning Issued")
    .addFields(
      { name: "Member", value: `${target.user.tag}`, inline: true },
      { name: "Moderator", value: `${interaction.user.tag}`, inline: true },
      { name: "Reason", value: reason },
      { name: "Total Warnings", value: `${warningCount}/${threshold}` }
    )
    .setTimestamp();

  await interaction.editReply({ embeds: [embed] });
  await postModLog(interaction.client, interaction.guildId!, embed);

  // DM the warned user
  try {
    await target.send(`You have been warned in **${interaction.guild?.name}** for: ${reason}. You now have ${warningCount}/${threshold} warnings.`);
  } catch {
    // User has DMs disabled, ignore
  }

  // Auto-ban if threshold reached
  if (warningCount >= threshold) {
    await target.ban({ reason: `Exceeded warning threshold (${threshold} warnings)` });
    await db.query(
      `INSERT INTO mod_actions (action_type, target_id, moderator_id, guild_id, reason)
       VALUES ('auto-ban', $1, $2, $3, $4)`,
      [target.user.id, interaction.client.user.id, interaction.guildId, `Exceeded warning threshold`]
    );
    await interaction.followUp({ content: `${target.user.tag} has been automatically banned for reaching ${threshold} warnings.` });
  }
}