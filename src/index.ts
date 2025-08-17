import { Client, Events, GatewayIntentBits, TextChannel } from "discord.js";

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.DirectMessages,
        GatewayIntentBits.GuildMembers,
    ],
});

client.once(Events.ClientReady, async (readyClient) => {
    console.log(`Logged in as ${readyClient.user?.tag}`);
});

client.on(Events.MessageCreate, async (message) => {
    console.log(`${message.author.tag} said ${message.content}`);
});

client.on(Events.GuildMemberAdd, async (member) => {
    console.log(`Debugging: ${member.user.tag} joined ${member.guild.name}`);
    const channel = member.guild.channels.cache.get(process.env.SERVER_ID!) as TextChannel;
    channel?.send(`${member.user} has been sworn to a lifetime of servitude.`);
});

client.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.isChatInputCommand()) return;

    if (interaction.commandName === "giggity") {
        await interaction.reply("Giggity!");
    }
});

await client.login(process.env.DISCORD_BOT_TOKEN);
