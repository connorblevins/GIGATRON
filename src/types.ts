import { SlashCommandBuilder, ChatInputCommandInteraction, type SlashCommandSubcommandsOnlyBuilder, } from "discord.js";

/**
 * Represents a slash command for the Discord bot.
 */
export interface Command {
    data: SlashCommandBuilder | SlashCommandSubcommandsOnlyBuilder;
    execute: (interaction: ChatInputCommandInteraction) => Promise<void>;
}

/**
 * Represents a Discord event handler.
 */
export interface Event {
    name: string;
    once: boolean;
    execute: (...args: any[]) => void;
}