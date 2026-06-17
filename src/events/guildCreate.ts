import { Events, Guild, EmbedBuilder, TextChannel, PermissionFlagsBits } from "discord.js";
import { db } from "../db";


export default {
  name: Events.GuildCreate,
  once: false,
  async execute(guild: Guild) {
    await db.query(
      `INSERT INTO guild_config (guild_id, warning_threshold)
       VALUES ($1, $2)
       ON CONFLICT (guild_id) DO NOTHING`,
      [guild.id, 3]
    );

    const channel = guild.systemChannel ??
      guild.channels.cache
        .filter(c => c.isTextBased() && c.permissionsFor(guild.members.me!)?.has("SendMessages"))
        .first() as TextChannel;

    if (!channel) return;

    const embed = new EmbedBuilder()
      .setColor("Blurple")
      .setTitle("Thanks for adding GIGATRON!")
      .setDescription("Here are some things to configure before getting started.")
      .addFields(
        { name: "Warning Threshold", value: "Use `/config threshold <number>` to set how many warnings before an auto-ban. Default is 3." },
        { name: "Mod Log Channel", value: "Use `/config modlog <channel>` to set where moderation actions are logged." },
      )
      .setFooter({ text: "You can change these at any time." })
      .setTimestamp();

    await channel.send({ embeds: [embed] });

    console.log(`[guildCreate] Joined guild: ${guild.name} (${guild.id})`);
  },
};