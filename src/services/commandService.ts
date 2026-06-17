import type { BotClient } from "../client";

export async function getServerOwnerId(client: BotClient, guildId: string): Promise<string | null> {
    const guild = await client.guilds.fetch(guildId).catch(() => null);
    return guild?.ownerId ?? null;
}
