import type { BotClient } from "./client";
import { SlashCommandBuilder, ChatInputCommandInteraction, type SlashCommandSubcommandsOnlyBuilder } from "discord.js";

/**
 * Represents a slash command for the Discord bot.
 */
export interface Command {
    owner?: boolean; // Optional property to indicate if the command is for the owner only
    mod?: boolean; // Optional property to indicate if the command is for moderators only
    data: SlashCommandBuilder | SlashCommandSubcommandsOnlyBuilder;
    execute: (interaction: ChatInputCommandInteraction, client?: BotClient) => Promise<void>;
}

/**
 * Represents a Discord event handler.
 */
export interface Event {
    name: string;
    once?: boolean;
    execute: (...args: unknown[]) => Promise<void> | void;
}