const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle
} = require("discord.js");

const giveawayService = require("../../services/giveawayService");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("giveaway")
        .setDescription("Manage giveaways.")

        .setDefaultMemberPermissions(
            PermissionFlagsBits.Administrator
        )

        .addSubcommand(sub =>
            sub
                .setName("start")
                .setDescription("Start a new giveaway.")

                .addStringOption(option =>
                    option
                        .setName("prize")
                        .setDescription("What is the prize?")
                        .setRequired(true)
                )

                .addIntegerOption(option =>
                    option
                        .setName("winners")
                        .setDescription("Number of winners.")
                        .setRequired(true)
                        .setMinValue(1)
                        .setMaxValue(20)
                )

                .addIntegerOption(option =>
                    option
                        .setName("duration")
                        .setDescription("Duration in minutes.")
                        .setRequired(true)
                        .setMinValue(1)
                        .setMaxValue(10080)
                )
        ),

    async execute(interaction) {

        const subcommand =
            interaction.options.getSubcommand();

        if (subcommand !== "start") {
            return;
        }

        const prize =
            interaction.options.getString("prize");

        const winners =
            interaction.options.getInteger("winners");

        const duration =
            interaction.options.getInteger("duration");

        try {

            const endsAt =
                new Date(
                    Date.now() +
                    duration * 60 * 1000
                );

            const embed =
                new EmbedBuilder()
                    .setColor("Gold")
                    .setTitle("🎉 GIVEAWAY")
                    .setDescription(
                        `## 🎁 ${prize}\n\n` +
                        `Click the button below to enter!\n\n` +
                        `🏆 Winners: **${winners}**\n` +
                        `⏰ Ends: <t:${Math.floor(endsAt.getTime() / 1000)}:R>`
                    )
                    .addFields({
                        name: "👥 Participants",
                        value: "0",
                        inline: true
                    })
                    .addFields({
                        name: "🎯 Hosted By",
                        value: interaction.user.toString(),
                        inline: true
                    })
                    .setFooter({
                        text: "UFL Bank • Giveaway"
                    })
                    .setTimestamp();

            const button =
                new ButtonBuilder()
                    .setCustomId("giveaway_enter")
                    .setLabel("🎉 Enter Giveaway")
                    .setStyle(ButtonStyle.Success);

            const row =
                new ActionRowBuilder()
                    .addComponents(button);

            const message =
                await interaction.channel.send({
                    embeds: [embed],
                    components: [row]
                });

            await giveawayService.createGiveaway({
                guildId: interaction.guild.id,
                channelId: interaction.channel.id,
                messageId: message.id,
                hostId: interaction.user.id,
                prize,
                winners,
                endsAt
            });

            await interaction.reply({
                content:
                    "✅ Giveaway created successfully!",
                ephemeral: true
            });

        } catch (error) {

            console.error("Giveaway creation error:", error);

            await interaction.reply({
                content:
                    "❌ Failed to create the giveaway.",
                ephemeral: true
            });
        }
    }
};