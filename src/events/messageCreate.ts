import { Events, Message } from "discord.js";

export default {
  name: Events.MessageCreate,
  once: false,
  async execute(message: Message) {
    if (message.author.bot) return;

    console.log(`${message.author.tag} said ${message.content}`);
  },
};