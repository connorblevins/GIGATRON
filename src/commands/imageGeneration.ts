import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js";
import OpenAI from "openai";

/** Initialize OpenAI client */

const openai = new OpenAI({ apiKey: process.env.OPEN_AI_KEY! });

/** Slash command to generate an AI image based on a user-provided prompt */

export const data = new SlashCommandBuilder()
    .setName("image")
    .setDescription("Generate an AI image")
    .addStringOption(option =>
        option
            .setName("prompt")
            .setDescription("Describe the image you want")
            .setRequired(true)
    );

/** Executes the image generation command */

export async function execute(interaction: ChatInputCommandInteraction) {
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
            .setColor('#44a3e3');

        interaction.editReply({ embeds: [errEmbed] });
    }
};

export const command = {
    data: data,
    execute: execute,
};

export default command;