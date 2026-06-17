import { BotClient } from "../client";

export async function setBotAvatar(client: BotClient, imageUrl: string): Promise<void> {
    if (!client.user) {
        throw new Error("Bot client is not ready.");
    }

    await client.user.setAvatar(imageUrl);
}
