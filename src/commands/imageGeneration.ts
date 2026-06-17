import { SlashCommandBuilder, ChatInputCommandInteraction, EmbedBuilder, ActionRowBuilder, AttachmentBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits } from "discord.js";
import { generateImage } from "../services/imageService";

/** Slash command to generate an AI image based on a user-provided prompt */

export const data = new SlashCommandBuilder()
    .setName("image")
    .setDefaultMemberPermissions(PermissionFlagsBits.SendMessages)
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
        const image = await generateImage(prompt.trim());
        const imageURL = image.url;
        const imageBase64 = image.data ? image.data.toString("base64") : undefined;

        if (!imageURL && !imageBase64) {
            await interaction.editReply("Failed to generate an image. Please try again later.");
            return;
        }

        const resultEmbed = new EmbedBuilder()
            .setTitle("Image Generated")
            .addFields({ name: "Prompt", value: prompt })
            .setColor("#44a3e3")
            .setFooter({
                text: `Requested by ${interaction.user.username}`,
                iconURL: interaction.user.displayAvatarURL(),
            });

        const components = [];
        const files = [];

        if (imageURL) {
            resultEmbed.setImage(imageURL);
            components.push(
                new ActionRowBuilder<ButtonBuilder>().addComponents(
                    new ButtonBuilder()
                        .setLabel("Download")
                        .setStyle(ButtonStyle.Link)
                        .setURL(imageURL)
                        .setEmoji("1101133529607327764")
                )
            );
        } else if (imageBase64) {
            const buffer = Buffer.from(imageBase64, "base64");
            const attachment = new AttachmentBuilder(buffer, { name: "generated-image.png" });
            files.push(attachment);
            resultEmbed.setImage("attachment://generated-image.png");
        }

        await interaction.editReply({
            embeds: [resultEmbed],
            components,
            files,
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