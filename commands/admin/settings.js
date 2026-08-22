const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    EmbedBuilder
} = require("discord.js");

const settingsService = require("../../services/settingsService");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("settings")
        .setDescription("Manage UFL Bank server settings.")
        .setDefaultMemberPermissions(
            PermissionFlagsBits.Administrator.toString()
        )

        // VIEW
        .addSubcommand(subcommand =>
            subcommand
                .setName("view")
                .setDescription("View the current server settings.")
        )

        // ECONOMY
        .addSubcommand(subcommand =>
            subcommand
                .setName("economy")
                .setDescription("Enable or disable the economy.")
                .addBooleanOption(option =>
                    option
                        .setName("enabled")
                        .setDescription("Enable or disable the economy.")
                        .setRequired(true)
                )
        )

        // SHOP
        .addSubcommand(subcommand =>
            subcommand
                .setName("shop")
                .setDescription("Enable or disable the shop.")
                .addBooleanOption(option =>
                    option
                        .setName("enabled")
                        .setDescription("Enable or disable the shop.")
                        .setRequired(true)
                )
        )

        // PURCHASES
        .addSubcommand(subcommand =>
            subcommand
                .setName("purchases")
                .setDescription("Enable or disable shop purchases.")
                .addBooleanOption(option =>
                    option
                        .setName("enabled")
                        .setDescription("Enable or disable purchases.")
                        .setRequired(true)
                )
        ),

    async execute(interaction) {

        if (!interaction.memberPermissions.has(
            PermissionFlagsBits.Administrator
        )) {
            return interaction.reply({
                content:
                    "❌ You need Administrator permission to use this command.",
                ephemeral: true
            });
        }

        const subcommand =
            interaction.options.getSubcommand();

        try {

            // =========================
            // VIEW
            // =========================

            if (subcommand === "view") {

                const settings =
                    await settingsService.getSettings(
                        interaction.guild.id
                    );

                const embed = new EmbedBuilder()
                    .setColor("Blue")
                    .setTitle("⚙️ UFL Bank Server Settings")
                    .addFields(
                        {
                            name: "💰 Economy",
                            value:
                                settings.economyEnabled
                                    ? "🟢 Enabled"
                                    : "🔴 Disabled",
                            inline: true
                        },
                        {
                            name: "🛒 Shop",
                            value:
                                settings.shopEnabled
                                    ? "🟢 Enabled"
                                    : "🔴 Disabled",
                            inline: true
                        },
                        {
                            name: "💳 Purchases",
                            value:
                                settings.purchasesEnabled
                                    ? "🟢 Enabled"
                                    : "🔴 Disabled",
                            inline: true
                        },
                        {
                            name: "💵 Cash",
                            value:
                                settings.cashEnabled
                                    ? "🟢 Enabled"
                                    : "🔴 Disabled",
                            inline: true
                        },
                        {
                            name: "⭐ Community Points",
                            value:
                                settings.communityPointsEnabled
                                    ? "🟢 Enabled"
                                    : "🔴 Disabled",
                            inline: true
                        },
                        {
                            name: "🎟️ Training Tokens",
                            value:
                                settings.trainingTokensEnabled
                                    ? "🟢 Enabled"
                                    : "🔴 Disabled",
                            inline: true
                        }
                    )
                    .setFooter({
                        text: `Server: ${interaction.guild.name}`
                    });

                return interaction.reply({
                    embeds: [embed],
                    ephemeral: true
                });
            }

            // =========================
            // ECONOMY
            // =========================

            if (subcommand === "economy") {

                const enabled =
                    interaction.options.getBoolean("enabled");

                await settingsService.updateSettings(
                    interaction.guild.id,
                    {
                        economyEnabled: enabled
                    }
                );

                return interaction.reply({
                    content:
                        `💰 Economy has been **${
                            enabled ? "enabled" : "disabled"
                        }**.`,
                    ephemeral: true
                });
            }

            // =========================
            // SHOP
            // =========================

            if (subcommand === "shop") {

                const enabled =
                    interaction.options.getBoolean("enabled");

                await settingsService.updateSettings(
                    interaction.guild.id,
                    {
                        shopEnabled: enabled
                    }
                );

                return interaction.reply({
                    content:
                        `🛒 Shop has been **${
                            enabled ? "enabled" : "disabled"
                        }**.`,
                    ephemeral: true
                });
            }

            // =========================
            // PURCHASES
            // =========================

            if (subcommand === "purchases") {

                const enabled =
                    interaction.options.getBoolean("enabled");

                await settingsService.updateSettings(
                    interaction.guild.id,
                    {
                        purchasesEnabled: enabled
                    }
                );

                return interaction.reply({
                    content:
                        `💳 Shop purchases have been **${
                            enabled ? "enabled" : "disabled"
                        }**.`,
                    ephemeral: true
                });
            }

        } catch (error) {

            console.error("Settings error:", error);

            return interaction.reply({
                content:
                    `❌ ${error.message}`,
                ephemeral: true
            });
        }
    }
};