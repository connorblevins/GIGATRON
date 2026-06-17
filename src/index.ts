import "dotenv/config";
import { botClient } from "./client";
import { deployCommands } from "./utils/deployCommands";
import { eventLoader } from "./utils/eventLoader";
import { commandLoader } from "./utils/commandLoader";
import { runMigrations } from "./db";

/**
 * Main entry point for the Discord bot.
 * Initializes the bot client, loads commands and events, and logs in.
 */

(async () => {
    await runMigrations();
    await commandLoader(botClient);
    await deployCommands();
    await eventLoader(botClient);
    await botClient.login(process.env.DISCORD_BOT_TOKEN);
})();