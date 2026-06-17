import { Events, GuildMember, TextChannel, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuComponent } from "discord.js";
import { db } from "../db";

/** Event handler for when a new member joins the guild */

export default {
    name: Events.GuildMemberAdd,
    once: false,
    async execute(member: GuildMember) {
        console.log(`${member.user.tag} joined ${member.guild.name}`);
        const channel = member.guild.channels.cache.get(process.env.SERVER_ID!) as TextChannel;

        if (!channel) {
            console.error("[memberAdd] Channel not found");
            return;
        }
        try {
            const embed = new EmbedBuilder()
                .setColor("NotQuiteBlack")
                .setTitle(`WELCOME TO ${member.guild.name.toUpperCase()}`)
                .setDescription(`by being in this server you are guaranteed more money throughout your lifetime, gonna be swimming in that shit twin.
                we do the same stuff any other discord server does. I would like to think what sets us apart from the rest is this cool ahh bot cuh.`)
                .setThumbnail(member.user.displayAvatarURL({ size: 128 }))
                .addFields(
                    { name: "Member Count", value: `${member.guild.memberCount}`, inline: true },
                    { name: "Join Date", value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: true },
                )

            const gitButton = new ButtonBuilder()
                .setLabel("GitHub for bot")
                .setStyle(ButtonStyle.Link)
                .setURL("https://youtu.be/dQw4w9WgXcQ?si=fhKuO4I97AiXGldm")

            const row = new ActionRowBuilder<ButtonBuilder>()
                .addComponents(
                    gitButton
                )

            await channel?.send({ embeds: [embed], components: [row] });

            await db.query(`INSERT INTO members (discord_id, guild_id, username, joined_at)
                            VALUES ($1, $2, $3, $4)
                            ON CONFLICT (discord_id, guild_id) DO UPDATE SET joined_at = $4, left_at = NULL`,
                [member.user.id, member.guild.id, member.user.tag, new Date()]);

            console.log(`[memberAdd] Welcome message sent to ${channel.name}`);
        } catch (error) {
            console.error(`[memberAdd] Error sending welcome message: ${error}`);
        }
    },
};