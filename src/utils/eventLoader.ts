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
        const eventDefinition = event.default;
        const isOnce = typeof eventDefinition.once === "boolean"
            ? eventDefinition.once
            : typeof eventDefinition.on === "boolean"
                ? !eventDefinition.on
                : false;

        console.log(`[eventLoader] Loaded event: ${eventDefinition.name} (${isOnce ? "once" : "on"})`);
        const listener = isOnce ? client.once.bind(client) : client.on.bind(client);
        listener(eventDefinition.name, eventDefinition.execute);
    }
}