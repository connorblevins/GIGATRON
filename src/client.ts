import { Client, Collection, GatewayIntentBits } from "discord.js";
import type { Command } from "./types.ts";

/**
 * BotClient extends the Discord.js Client to include a collection of commands.
 */

export class BotClient extends Client {
    /**
     * Collection of all loaded commands, designated by command name.
     */

    public commands: Collection<string, Command>;

    /**
     * Constructs a new BotClient with the required intents and initializes the commands collection.
     */

    constructor() {
        super({
            intents: [
                GatewayIntentBits.Guilds,
                GatewayIntentBits.GuildMessages,
                GatewayIntentBits.MessageContent,
                GatewayIntentBits.DirectMessages,
                GatewayIntentBits.GuildMembers,
            ],
        });

        this.commands = new Collection<string, Command>();
    }
}

export const botClient = new BotClient();