import { SlashCommandBuilder, ChatInputCommandInteraction, GuildMember, EmbedBuilder, PermissionFlagsBits } from "discord.js";
import { db } from "../db";

export const data = new SlashCommandBuilder()
  .setName("warnings")
  .setDescription("View warnings for a member")
  .addUserOption(option =>
    option.setName("target")
      .setDescription("The member to check")
      .setRequired(true)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers);

export async function execute(interaction: ChatInputCommandInteraction) {
  const target = interaction.options.getMember("target") as GuildMember;

  if (!target) {
    return interaction.reply({ content: "Member not found.", ephemeral: true });
  }

  const { rows } = await db.query(
    `SELECT reason, moderator_id, created_at FROM warnings
     WHERE discord_id = $1 AND guild_id = $2
     ORDER BY created_at DESC`,
    [target.user.id, interaction.guildId]
  );

  if (rows.length === 0) {
    return interaction.reply({ content: `${target.user.tag} has no warnings.`, ephemeral: true });
  }

  const warningList = rows.map((w, i) =>
    `**${i + 1}.** ${w.reason} — <@${w.moderator_id}> <t:${Math.floor(new Date(w.created_at).getTime() / 1000)}:R>`
  ).join("\n");

  const embed = new EmbedBuilder()
    .setColor("Yellow")
    .setTitle(`Warnings for ${target.user.tag}`)
    .setDescription(warningList)
    .setFooter({ text: `Total: ${rows.length} warning(s)` })
    .setTimestamp();

  await interaction.reply({ embeds: [embed], ephemeral: true });
}