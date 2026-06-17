import { SlashCommandBuilder, ChatInputCommandInteraction, GuildMember, EmbedBuilder, PermissionFlagsBits } from "discord.js";
import { db } from "../db";
import { postModLog } from "../services/modLogService";

export const data = new SlashCommandBuilder()
  .setName("ban")
  .setDescription("Ban a member")
  .addUserOption(option =>
    option.setName("target")
      .setDescription("The member to ban")
      .setRequired(true)
  )
  .addStringOption(option =>
    option.setName("reason")
      .setDescription("Reason for the ban")
      .setRequired(false)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers);

export async function execute(interaction: ChatInputCommandInteraction) {
  const target = interaction.options.getMember("target") as GuildMember;
  const reason = interaction.options.getString("reason") ?? "No reason provided";

  if (!target) {
    return interaction.reply({ content: "Member was notfound.", ephemeral: true });
  }

  if (target.user.bot) {
    return interaction.reply({ content: "You can't ban a bot.", ephemeral: true });
  }

  if (target.id === interaction.user.id) {
    return interaction.reply({ content: "You can't ban yourself.", ephemeral: true });
  }

  if (!target.bannable) {
    return interaction.reply({ content: "I can't ban this member. They may have a higher role than me.", ephemeral: true });
  }

  await interaction.deferReply();

  // DM before ban so the message can actually be delivered
  try {
    await target.send(`You have been banished to the shadow realm from **${interaction.guild?.name}** for: ${reason}`);
  } catch {
    console.log("User does not have DM's open.");
  }

  await target.ban({ reason });

  // Log to mod_actions
  await db.query(
    `INSERT INTO mod_actions (action_type, target_id, moderator_id, guild_id, reason)
     VALUES ('ban', $1, $2, $3, $4)`,
    [target.user.id, interaction.user.id, interaction.guildId, reason]
  );

  const embed = new EmbedBuilder()
    .setColor("Red")
    .setTitle("Member Sent to the Shadow Realm.")
    .addFields(
      { name: "Member", value: `${target.user.tag}`, inline: true },
      { name: "Moderator", value: `${interaction.user.tag}`, inline: true },
      { name: "Reason", value: reason }
    )
    .setTimestamp();

  await interaction.editReply({ embeds: [embed] });
  await postModLog(interaction.client, interaction.guildId!, embed);
}