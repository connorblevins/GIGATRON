import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder, PermissionFlagsBits, TextChannel, ChannelType } from "discord.js";
import { db } from "../db";

export const data = new SlashCommandBuilder()
  .setName("modfig")
  .setDescription("Configure GIGATRON moderation for this server")
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  .addSubcommand(sub =>
    sub.setName("threshold")
      .setDescription("Set the warning threshold before auto-ban")
      .addIntegerOption(option =>
        option.setName("amount")
          .setDescription("Number of warnings before auto-ban (1-100)")
          .setRequired(true)
          .setMinValue(1)
          .setMaxValue(100)
      )
  )
  .addSubcommand(sub =>
    sub.setName("modlog")
      .setDescription("Set the mod log channel")
      .addChannelOption(option =>
        option.setName("channel")
          .setDescription("Channel to post the bot's moderation logs to")
          .addChannelTypes(ChannelType.GuildText)
          .setRequired(false)
      )
  )
  .addSubcommand(sub =>
    sub.setName("view")
      .setDescription("View current configuration")
  );

export async function execute(interaction: ChatInputCommandInteraction) {
  const subcommand = interaction.options.getSubcommand();

  switch (subcommand) {
    case "threshold": {
      const amount = interaction.options.getInteger("amount", true);

      await db.query(
        `INSERT INTO guild_config (guild_id, warning_threshold)
         VALUES ($1, $2)
         ON CONFLICT (guild_id) DO UPDATE SET warning_threshold = $2`,
        [interaction.guildId, amount]
      );

      const embed = new EmbedBuilder()
        .setColor("Green")
        .setTitle("Warning Threshold Updated")
        .setDescription(`Auto-ban will trigger after **${amount}** warnings.`)
        .setTimestamp();

      return interaction.reply({ embeds: [embed] });
    }

    case "modlog": {
      const channel = interaction.options.getChannel("channel", true) as TextChannel;

      await db.query(
        `INSERT INTO guild_config (guild_id, mod_log_channel_id)
         VALUES ($1, $2)
         ON CONFLICT (guild_id) DO UPDATE SET mod_log_channel_id = $2`,
        [interaction.guildId, channel.id]
      );

      const embed = new EmbedBuilder()
        .setColor("Green")
        .setTitle("Mod Log Channel Updated")
        .setDescription(`GIGATRON's moderation log's will be posted in ${channel}.`)
        .setTimestamp();

      return interaction.reply({ embeds: [embed], ephemeral: true });
    }

    case "view": {
      const { rows } = await db.query(
        `SELECT * FROM guild_config WHERE guild_id = $1`,
        [interaction.guildId]
      );

      const config = rows[0];
      const modLogChannel = config?.mod_log_channel_id
        ? `<#${config.mod_log_channel_id}>`
        : "Not set";

      const embed = new EmbedBuilder()
        .setColor("Blurple")
        .setTitle("GIGATRON's Mod Configuration")
        .addFields(
          { name: "Warning Threshold", value: `${config?.warning_threshold ?? 3}`, inline: true },
          { name: "Mod Log Channel", value: modLogChannel, inline: true },
        )
        .setTimestamp();

      return interaction.reply({ embeds: [embed], ephemeral: true });
    }
  }
}