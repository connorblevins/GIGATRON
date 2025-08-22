import { ChatInputCommandInteraction, EmbedBuilder, MessageFlags, SlashCommandBuilder } from "discord.js";
import type { BotClient } from "../client";

/**
 * Slash command to animate the bot's avatar with a provided GIF image.
 * This command is restricted to bot owners.
 */
export const data = new SlashCommandBuilder()
    .setName("animate-avatar")
    .setDescription("Allows you to upload gif image to apply animation to bot avatar.")
    .addAttachmentOption(option =>
        option.setName("avatar")
            .setDescription("The gif to upload.")
            .setRequired(true))

/**
 * Executes the command to animate the bot's avatar with a provided GIF image.
 * @param interaction - The interaction object from Discord.
 * @param client - The bot client instance.
 * @returns Promise<void>
 */
export async function execute(interaction: ChatInputCommandInteraction, client: BotClient) {

    if (interaction.user.id !== process.env.OWNER_ID) {
        await interaction.reply({
            content: "Only the bot owner can use this command.",
            flags: MessageFlags.Ephemeral
        });
        return;
    }

    const { options } = interaction;
    const avatar = options.getAttachment("avatar");

    async function sendMessage(message: any) {
        const embed = new EmbedBuilder()
            .setColor("DarkButNotBlack")
            .setDescription(message)

        await interaction.reply({
            embeds: [embed],
            flags: MessageFlags.Ephemeral
        }).catch((_error: any) => { });
    }
    if (!avatar || !avatar.contentType || !avatar.contentType.startsWith("image/gif")) {
        return sendMessage("Please upload a valid GIF image.");
    }

    if (client.user) {
        await client.user.setAvatar(avatar.url).catch((err) => {
            console.error(`[animatePic] Error setting avatar: ${err}`);
            return sendMessage("Failed to set the bot's avatar. Please ensure the image is a valid GIF.");
        });
    } else {
        await sendMessage("Bot user is not available or attatchment is not available.");
    }
    await sendMessage("Bot avatar has been successfully updated with the provided GIF image.");
};

export const command = {
    owner: true,
    data: data,
    execute: execute,
}