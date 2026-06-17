import { REST, Routes } from 'discord.js';
import path from "path";
import { readFiles } from "./folderReader";

/**
 * Deploys all commands to Discord for the specified guild and client.
 * Registers all slash commands with Discord using the REST API.
 * @returns Promise<void>
 */
export const deployCommands = async () => {

    if (!process.env.DISCORD_BOT_TOKEN || !process.env.CLIENT_ID || !process.env.GUILD_ID) {
        console.error("Missing environment variables: DISCORD_BOT_TOKEN, CLIENT_ID, or GUILD_ID");
        return;
    }
    const commands: any[] = [];
    const commandFiles = readFiles(path.join(__dirname, "../commands"));

    for (const file of commandFiles) {

        const imported = await import(file);

        if (!imported?.data || typeof imported.data.toJSON !== 'function') {
            console.warn(`Command in file ${file} is missing 'data' export or 'toJSON' method.`);
            continue;
        }

        // MOVED HERE: Inside the loop, so it runs for every file
        commands.push(imported.data.toJSON());
    }

    const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_BOT_TOKEN!);

    try {
        await rest.put(
            Routes.applicationCommands(process.env.CLIENT_ID!),
            { body: commands },
        );

        console.log("Slash commands deployed!");
    } catch (error) {
        console.log(`There was an error: ${error}`)
    }
};