import { SlashCommandBuilder, ChatInputCommandInteraction, PermissionFlagsBits } from "discord.js";

/** Slash command that replies with "Giggity!" */

export const data = new SlashCommandBuilder()
    .setDefaultMemberPermissions(PermissionFlagsBits.SendMessages)
    .setName("giggity")
    .setDescription("Returns giggity!");

/** Executes the giggity command */

export async function execute(interaction: ChatInputCommandInteraction) {
    if (!interaction.replied && !interaction.deferred) {
        await interaction.reply({ content: 'Giggity', ephemeral: true });
    }
}

export const command = {
    data,
    execute,
};
export default command;