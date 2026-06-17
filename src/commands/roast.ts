import { SlashCommandBuilder, ChatInputCommandInteraction, GuildMember, EmbedBuilder, PermissionFlagsBits } from "discord.js";
import { db } from "../db";
import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPEN_AI_KEY });

export const data = new SlashCommandBuilder()
  .setName("roast")
  .setDefaultMemberPermissions(PermissionFlagsBits.SendMessages)
  .setDescription("Roast a member using AI")
  .addUserOption(option =>
    option.setName("target")
      .setDescription("The member to roast")
      .setRequired(true)
  );

export async function execute(interaction: ChatInputCommandInteraction) {
  const target = interaction.options.getMember("target") as GuildMember;

  if (!target) {
    return interaction.reply({ content: "Member not found.", ephemeral: true });
  }

  if (target.id === interaction.user.id) {
    return interaction.reply({ content: "Roasting yourself? That's already pretty sad.", ephemeral: true });
  }

  await interaction.deferReply();

  // Check if user has enough points
  const { rows } = await db.query(
    `SELECT points FROM points WHERE discord_id = $1 AND guild_id = $2`,
    [interaction.user.id, interaction.guildId]
  );

  const userPoints = rows[0]?.points ?? 0;
  const roastCost = 10;

  if (userPoints < roastCost) {
    return interaction.editReply({ content: `You need at least **${roastCost} points** to roast someone. You only have **${userPoints}**.` });
  }

  // Deduct points
  await db.query(
    `UPDATE points SET points = points - $1 WHERE discord_id = $2 AND guild_id = $3`,
    [roastCost, interaction.user.id, interaction.guildId]
  );

  // Generate roast
  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: "You are a savage but funny roast bot for a friend group Discord server. Keep roasts under 3 sentences, funny and creative, not genuinely mean or offensive."
      },
      {
        role: "user",
        content: `Roast a Discord user named ${target.displayName}.`
      }
    ],
    max_tokens: 150
  });

  const roast = completion.choices[0]?.message?.content ?? "I tried to roast them but even AI gave up.";

  const embed = new EmbedBuilder()
    .setColor("Orange")
    .setTitle(`${target.displayName} got roasted!`)
    .setDescription(roast)
    .setThumbnail(target.user.displayAvatarURL({ size: 128 }))
    .setFooter({ text: `Roasted by ${interaction.user.tag} • Cost: ${roastCost} points` })
    .setTimestamp();

  await interaction.editReply({ embeds: [embed] });
}