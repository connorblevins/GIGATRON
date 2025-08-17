import { Client, Events, GatewayIntentBits, TextChannel, ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } from "discord.js";
import OpenAI from "openai";


const openai = new OpenAI({
    apiKey: process.env.OPEN_AI_KEY!,
});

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

    if (interaction.commandName === "image") {

        await interaction.deferReply();

        const prompt = interaction.options.getString("prompt");

        if (!prompt) {
            await interaction.editReply("You must provide a prompt to generate an image.");
            return;
        }

        try {
            const response = await openai.images.generate({
                model: "dall-e-2",
                prompt: prompt,
                n: 1,
                size: "1024x1024",
            });

            const imageURL = response.data?.at(0)?.url;

            const row = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setLabel(`Download`)
                    .setStyle(ButtonStyle.Link)
                    .setURL(`${imageURL}`)
                    .setEmoji('1101133529607327764')
            );

            const resultEmbed = new EmbedBuilder()
                .setTitle('Image Generated')
                .addFields({ name: 'Prompt', value: prompt })
                .setImage(imageURL!)
                .setColor('#44a3e3')
                .setFooter({
                    text: `Requested by ${interaction.user.username}`,
                    iconURL: interaction.user.displayAvatarURL(),
                });

            await interaction.editReply({
                embeds: [resultEmbed],

            });

        } catch (error) {
            const errEmbed = new EmbedBuilder()
                .setTitle('An error occurred')
                .setDescription('```' + error + '```')
                .setColor(0xe32424);

            interaction.editReply({ embeds: [errEmbed] });
        }
    }
});

await client.login(process.env.DISCORD_BOT_TOKEN);
