import { ActionRowBuilder, ButtonBuilder, ButtonStyle, ComponentType, EmbedBuilder, Guild, GuildChannel, GuildMember, Message, TextChannel, MessageFlags, type Interaction } from "discord.js";
import type { BotClient } from "../client";

/** Handles interaction creation events, specifically for chat input commands (slash commands) */

export default {

    name: "interactionCreate",
    once: false,
    async execute(interaction: Interaction) {

        console.log("[interactionCreate] Event fired");

        if (!interaction.isChatInputCommand()) {

            console.log("[interactionCreate] Not a chat input command");
            return;
        }

        console.log(`[interactionCreate] Command received: ${interaction.commandName}`);

        const client = interaction.client as BotClient;
        const command = client.commands.get(interaction.commandName);

        if (!command) {

            console.log(`[interactionCreate] Command not found in client.commands: ${interaction.commandName}`);
            return;
        }
        console.log(`[interactionCreate] Executing command: ${interaction.commandName}`);
        try {

            await command.execute(interaction, client);
            console.log(`[interactionCreate] Command executed successfully: ${interaction.commandName}`);
        } catch (error) {

            // Log the error to the console
            console.error(error);

            /**
             * Error handling and logging system
             * Replies to the user that an error occurred and logs detailed information to a specified logging channel
             * Includes a button to fetch additional user and context information related to the error
             */
            await interaction.reply({
                content: "There was an error executing this command!",
                flags: MessageFlags.Ephemeral
            }).catch((_error: any) => { });

            const guild = interaction.guild as Guild | null;
            const member = interaction.member as GuildMember | null;
            const channel = interaction.channel as GuildChannel | null;
            const errorTime = `<t:${Math.floor(Date.now() / 1000)}:R>`;

            const loggingChannelId = process.env.LOGGING_ID;
            const sendChannel = loggingChannelId
                ? interaction.client.channels.cache.get(loggingChannelId) as TextChannel | null
                : null;

            const errorStack = ((error as Error).stack ?? "No stack.").slice(0, 1000);
            const errorMsg = ((error as Error).message ?? "No message.").slice(0, 1000);

            const embed = new EmbedBuilder()
                .setColor("DarkPurple")
                .setDescription("An error has been flagged while using a slash command. All other forms of interaction won't be logged by this system.")
                .addFields({ name: "Error Command", value: `\`${interaction.commandName}\`` })
                .addFields({ name: "Error Stack", value: `\`${errorStack}\`` })
                .addFields({ name: "Error Message", value: `\`${errorMsg}\`` })
                .addFields({ name: "Error Time", value: errorTime })
                .setFooter({ text: "Error Flag System" })
                .setTimestamp();

            const button = new ButtonBuilder()
                .setCustomId("fetch Error: User Info")
                .setLabel("Fetch Error Info")
                .setStyle(ButtonStyle.Danger);

            const row = new ActionRowBuilder<ButtonBuilder>().addComponents(button);

            if (!sendChannel) {
                console.warn("[interactionCreate] Logging channel not found. Skipping error log.");
                return;
            }

            const message = await sendChannel.send({ embeds: [embed], components: [row] }).catch(() => null) as Message | null;
            if (!message) {
                console.warn("[interactionCreate] Failed to send error report message.");
                return;
            }

            const time = 300_000;
            const collector = message.createMessageComponentCollector({
                componentType: ComponentType.Button,
                time
            });

            collector.on('collect', async i => {
                if (i.customId === "fetch Error: User Info") {
                    const userEmbed = new EmbedBuilder()
                        .setColor("DarkPurple")
                        .setDescription("The user has triggered a slash command error using one of the commands above.")
                        .addFields({ name: "Error Guild", value: `\`${guild?.name ?? "Unknown"} (${guild?.id ?? "Unknown"})\`` })
                        .addFields({ name: "Error User", value: `\`${member?.user.username ?? "Unknown"}(${member?.id ?? "Unknown"})\`` })
                        .addFields({ name: "Error Command Channel", value: `\`${channel?.name ?? "Unknown"}(${channel?.id ?? "Unknown"})\`` })
                        .setTimestamp();

                    await i.reply({ embeds: [userEmbed], flags: MessageFlags.Ephemeral });
                }
            });

            collector.on('end', async () => {
                button.setDisabled(true);
                embed.setFooter({ text: "Error Flag System -- fetch has expired" });
                await message.edit({ embeds: [embed], components: [row] });
            });
        }
    }
}