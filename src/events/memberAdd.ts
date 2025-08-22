import { Events, GuildMember, TextChannel, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuComponent } from "discord.js";

/** Event handler for when a new member joins the guild */

export default {
    name: Events.GuildMemberAdd,
    once: true,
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
                .setTitle(`WELCOME TO ${member.guild.name.toUpperCase}`)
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

            const projectButton = new ButtonBuilder()
                .setLabel("projects channel")
                .setStyle(ButtonStyle.Link)
                .setURL(`https://discord.com/channels/<${process.env.PROJECT_ID}`);

            const row = new ActionRowBuilder<ButtonBuilder>()
                .addComponents(
                    gitButton,
                    projectButton
                )

            await channel?.send({ embeds: [embed], components: [row] });
            console.log(`[memberAdd] Welcome message sent to ${channel.name}`);
        } catch (error) {
            console.error(`[memberAdd] Error sending welcome message: ${error}`);
        }
    },
};