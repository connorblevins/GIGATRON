import { SlashCommandBuilder, ChatInputCommandInteraction } from "discord.js";

/** Slash command that replies with "Giggity!" */

export const data = new SlashCommandBuilder()
    .setName("giggity")
    .setDescription("Returns giggity!");

/** Executes the giggity command */

export async function execute(interaction: ChatInputCommandInteraction) {
    if (!interaction.replied && !interaction.deferred) {
        await interaction.reply(`Giggity!`);
    }
}

export const command = {
    data,
    execute,
};
export default command;