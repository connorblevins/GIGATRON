import { SlashCommandBuilder, ChatInputCommandInteraction, GuildMember, EmbedBuilder, PermissionFlagsBits } from "discord.js";
import { db } from "../db";

export const data = new SlashCommandBuilder()
    .setName("points")
    .setDescription("Manage points for a member")
    .addSubcommand(sub =>
        sub.setName("give")
            .setDescription("Give points to a member")
            .addUserOption(option =>
                option.setName("target")
                    .setDescription("The member to give points to")
                    .setRequired(true)
            )
            .addIntegerOption(option =>
                option.setName("amount")
                    .setDescription("Amount of points to give")
                    .setRequired(true)
                    .setMinValue(1)
                    .setMaxValue(1000)
            )
    )
    .addSubcommand(sub =>
        sub.setName("take")
            .setDescription("Take points from a member")
            .addUserOption(option =>
                option.setName("target")
                    .setDescription("The member to take points from")
                    .setRequired(true)
            )
            .addIntegerOption(option =>
                option.setName("amount")
                    .setDescription("Amount of points to take")
                    .setRequired(true)
                    .setMinValue(1)
                    .setMaxValue(1000)
            )
    )
    .addSubcommand(sub =>
        sub.setName("check")
            .setDescription("Check points for a member")
            .addUserOption(option =>
                option.setName("target")
                    .setDescription("The member to check (defaults to yourself)")
                    .setRequired(false)
            )
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers);

export async function execute(interaction: ChatInputCommandInteraction) {
    const subcommand = interaction.options.getSubcommand();

    switch (subcommand) {
        case "give": {
            await interaction.deferReply();
            const target = interaction.options.getMember("target") as GuildMember;
            const amount = interaction.options.getInteger("amount", true);

            if (!target) return interaction.editReply({ content: "Member not found." });
            if (target.user.bot) return interaction.editReply({ content: "You cannot give points to a bot." });

            const { rows } = await db.query(
                `INSERT INTO points (discord_id, guild_id, points)
         VALUES ($1, $2, $3)
         ON CONFLICT (discord_id, guild_id) DO UPDATE SET points = points.points + $3
         RETURNING points`,
                [target.user.id, interaction.guildId, amount]
            );

            const embed = new EmbedBuilder()
                .setColor("Green")
                .setTitle("Points Given")
                .addFields(
                    { name: "Member", value: `${target.user.tag}`, inline: true },
                    { name: "Points Given", value: `+${amount}`, inline: true },
                    { name: "Total Points", value: `${rows[0].points}`, inline: true }
                )
                .setTimestamp();

            return interaction.editReply({ embeds: [embed] });
        }

        case "take": {
            await interaction.deferReply();
            const target = interaction.options.getMember("target") as GuildMember;
            const amount = interaction.options.getInteger("amount", true);

            if (!target) return interaction.editReply({ content: "Member not found." });
            if (target.user.bot) return interaction.editReply({ content: "You cannot take points from a bot." });

            const { rows } = await db.query(
                `INSERT INTO points (discord_id, guild_id, points)
                    VALUES ($1, $2, 0)
                    ON CONFLICT (discord_id, guild_id) DO UPDATE SET points = points.points - $3
                    RETURNING points`,
                [target.user.id, interaction.guildId, amount]
            );

            const embed = new EmbedBuilder()
                .setColor("Red")
                .setTitle("Points Taken")
                .addFields(
                    { name: "Member", value: `${target.user.tag}`, inline: true },
                    { name: "Points Taken", value: `-${amount}`, inline: true },
                    { name: "Total Points", value: `${rows[0].points}`, inline: true }
                )
                .setTimestamp();

            return interaction.editReply({ embeds: [embed] });
        }

        case "check": {
            await interaction.deferReply({ ephemeral: true });
            const target = (interaction.options.getMember("target") ?? interaction.member) as GuildMember;

            if (!target) return interaction.editReply({ content: "Member not found." });

            const { rows } = await db.query(
                `SELECT points FROM points WHERE discord_id = $1 AND guild_id = $2`,
                [target.user.id, interaction.guildId]
            );

            const embed = new EmbedBuilder()
                .setColor("Blurple")
                .setTitle("Points")
                .addFields(
                    { name: "Member", value: `${target.user.tag}`, inline: true },
                    { name: "Points", value: `${rows[0]?.points ?? 0}`, inline: true }
                )
                .setTimestamp();

            return interaction.editReply({ embeds: [embed] });
        }
    }
}