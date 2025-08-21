import { Events } from "discord.js";
import { BotClient } from "../client";

/** Event handler for when the client is ready */
/** This event is triggered when the bot has successfully logged in and is ready to start receiving events. */

export default {
    name: Events.ClientReady,
    once: true,
    execute(client: BotClient) {
        console.log(`Logged in as ${client.user?.tag}`);
    }
};