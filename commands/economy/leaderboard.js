const {
    SlashCommandBuilder,
    EmbedBuilder
} = require("discord.js");

const User = require("../../models/user");
const { formatMoney } = require("../../utils/formatMoney");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("leaderboard")
        .setDescription("View the richest users in this server."),

    async execute(interaction) {

        const users = await User.find()
            .sort({ cash: -1 })
            .limit(10);

        if (users.length === 0) {
            return interaction.reply("No users found.");
        }

        let description = "";

        for (let i = 0; i < users.length; i++) {

            const user = users[i];

            let member;

            try {
                member = await interaction.guild.members.fetch(user.userId);
            } catch {
                continue;
            }

            let medal = `**#${i + 1}**`;

            if (i === 0) medal = "🥇";
            if (i === 1) medal = "🥈";
            if (i === 2) medal = "🥉";

            description += `${medal} **${member.user.username}**\n`;
            description += `💶 ${formatMoney(user.cash)}\n\n`;
        }

        const embed = new EmbedBuilder()
            .setColor("Gold")
            .setTitle("🏦 UFL Bank Leaderboard")
            .setDescription(description)
            .setFooter({
                text: "Top 10 Richest Users"
            });

        await interaction.reply({
            embeds: [embed]
        });

    }
};