import { Events, GuildMember } from "discord.js";
import { db } from "../db";

export default {
    name: Events.GuildMemberRemove,
    once: false,
    async execute(member: GuildMember) {
        await db.query(
            `UPDATE members SET left_at = $1 WHERE discord_id = $2 AND guild_id = $3`,
            [new Date(), member.user.id, member.guild.id]
        );
        console.log(`[memberRemove] ${member.user.tag} left ${member.guild.name}`);
    },
};