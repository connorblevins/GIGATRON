import { EmbedBuilder, TextChannel, Client } from "discord.js";
import { db } from "../db";

export async function postModLog(
  client: Client,
  guildId: string,
  embed: EmbedBuilder
) {
  const config = await db.query(
    `SELECT mod_log_channel_id FROM guild_config WHERE guild_id = $1`,
    [guildId]
  );

  const channelId = config.rows[0]?.mod_log_channel_id;
  if (!channelId) return;

  const channel = client.channels.cache.get(channelId) as TextChannel;
  if (!channel) return;

  await channel.send({ embeds: [embed] });
}