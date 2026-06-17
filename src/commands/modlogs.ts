import { SlashCommandBuilder, ChatInputCommandInteraction, GuildMember, EmbedBuilder, PermissionFlagsBits } from "discord.js";
import { db } from "../db";

export const data = new SlashCommandBuilder()
  .setName("modlogs")
  .setDescription("View mod action history for a member")
  .addUserOption(option =>
    option.setName("target")
      .setDescription("The member to check")
      .setRequired(true)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers);

export async function execute(interaction: ChatInputCommandInteraction) {
  await interaction.deferReply({ ephemeral: true });

  const target = interaction.options.getMember("target") as GuildMember;

  if (!target) {
    return interaction.editReply({ content: "Member not found." });
  }

  const { rows } = await db.query(
    `SELECT action_type, moderator_id, reason, created_at
     FROM mod_actions
     WHERE target_id = $1 AND guild_id = $2
     ORDER BY created_at DESC`,
    [target.user.id, interaction.guildId]
  );

  if (rows.length === 0) {
    return interaction.editReply({ content: `${target.user.tag} has no mod actions.` });
  }

  const actionList = rows.map((a, i) =>
    `**${i + 1}.** \`${a.action_type}\` — ${a.reason} — <@${a.moderator_id}> <t:${Math.floor(new Date(a.created_at).getTime() / 1000)}:R>`
  ).join("\n");

  const embed = new EmbedBuilder()
    .setColor("DarkPurple")
    .setTitle(`Mod Logs for ${target.user.tag}`)
    .setDescription(actionList)
    .setFooter({ text: `Total: ${rows.length} action(s)` })
    .setTimestamp();

  await interaction.editReply({ embeds: [embed] });
}