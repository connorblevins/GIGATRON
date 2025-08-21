import type { BotClient } from "../client";
import { readFiles } from "./folderReader";
import path from "path";

/**
 * Loads all event files and registers them with the Discord client.
 * @param client - The bot client instance.
 * @returns Promise<void>
 */

export async function eventLoader(client: BotClient) {
    const eventFiles = readFiles(path.join(__dirname, "../events"));

    for (const file of eventFiles) {

        const event = await import(file);
        if (event.default.once) {
            console.log(`[eventLoader] Loaded one-time event: ${event.default.name}`);
            client.once(event.default.name, event.default.execute);
        } else {
            console.log(`[eventLoader] Loaded event: ${event.default.name}`);
            client.on(event.default.name, event.default.execute);
        }
    }
}