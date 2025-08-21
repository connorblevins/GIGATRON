import { Events, Message } from "discord.js";

/** Event handler for when a message is created in the guild */

export default {
    name: Events.MessageCreate,
    once: true,
    async execute(message: Message) {
        console.log(`${message.author.tag} said ${message.content}`);
    },
};