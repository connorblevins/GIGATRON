import path from "path";
import type { BotClient } from "../client";
import { readFiles } from "./folderReader";

/**
 * Loads all command files and registers them in the client's commands collection.
 * @param client - The bot client instance.
 * @returns Promise<void>
 */

export async function commandLoader(client: BotClient) {

    const commandFiles = readFiles(path.join(__dirname, "../commands"));
    for (const filePath of commandFiles) {

        const imported = await import(filePath);
        const command = imported.command || imported;
        if (command?.data && command?.execute) {

            client.commands.set(command.data.name, command);
            console.log(`[commandLoader] Loaded command: ${command.data.name}`);
        } else {

            console.warn(`[commandLoader] Skipped file: ${path.basename(filePath)} (missing 'data' or 'execute')`);
        }
    }
}