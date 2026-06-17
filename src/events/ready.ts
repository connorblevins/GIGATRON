import { Events } from "discord.js";
import { BotClient } from "../client";
import { db } from "../db";

export default {
  name: Events.ClientReady,
  once: true,
  async execute(client: BotClient) {
    console.log(`Logged in as ${client.user?.tag}`);

    for (const guild of client.guilds.cache.values()) {
      // Seed guild config
      await db.query(
        `INSERT INTO guild_config (guild_id, warning_threshold)
         VALUES ($1, 3)
         ON CONFLICT (guild_id) DO NOTHING`,
        [guild.id]
      );

      // Seed members and points
      const members = await guild.members.fetch();
      for (const member of members.values()) {
        if (member.user.bot) continue;

        await db.query(
          `INSERT INTO members (discord_id, guild_id, username, joined_at)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (discord_id, guild_id) DO NOTHING`,
          [member.user.id, guild.id, member.user.tag, member.joinedAt ?? new Date()]
        );

        await db.query(
          `INSERT INTO points (discord_id, guild_id, points)
           VALUES ($1, $2, 0)
           ON CONFLICT (discord_id, guild_id) DO NOTHING`,
          [member.user.id, guild.id]
        );
      }

      console.log(`[ready] Seeded ${members.size} members in ${guild.name}`);
    }
  }
};