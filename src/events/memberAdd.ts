import { Events, GuildMember, TextChannel } from "discord.js";

/** Event handler for when a new member joins the guild */

export default {
    name: Events.GuildMemberAdd,
    once: true,
    async execute(member: GuildMember) {
        console.log(`${member.user.tag} joined ${member.guild.name}`);
        const channel = member.guild.channels.cache.get(process.env.SERVER_ID!) as TextChannel;
        await channel?.send(`${member.user} has been sworn to a lifetime of servitude.`);
    },
};