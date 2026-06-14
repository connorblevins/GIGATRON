import "dotenv/config";import { BotClient } from "./client";
import { deployCommands } from "./utils/deployCommands";
import { eventLoader } from "./utils/eventLoader";
import { commandLoader } from "./utils/commandLoader";

/**
 * Main entry point for the Discord bot.
 * Initializes the bot client, loads commands and events, and logs in.
 */

(async () => { 

    const client = new BotClient();
    await commandLoader(client);
    await deployCommands();
    await eventLoader(client);
    await client.login(process.env.DISCORD_BOT_TOKEN);

})();