const {
    SlashCommandBuilder,
    EmbedBuilder
} = require("discord.js");

const shopService = require("../../services/shopService");
const settingsService = require("../../services/settingsService");
const { formatMoney } = require("../../utils/formatMoney");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("shop")
        .setDescription("View the UFL Bank shop."),

    async execute(interaction) {

        try {

            const settings =
                await settingsService.getSettings(
                    interaction.guild.id
                );

            if (!settings.economyEnabled) {
                return interaction.reply({
                    content:
                        "❌ The economy is currently disabled on this server.",
                    ephemeral: true
                });
            }

            if (!settings.shopEnabled) {
                return interaction.reply({
                    content:
                        "❌ The shop is currently disabled on this server.",
                    ephemeral: true
                });
            }

            const items =
                await shopService.getAllItems();

            if (items.length === 0) {
                return interaction.reply({
                    content:
                        "🛒 The shop is currently empty.",
                    ephemeral: true
                });
            }

            const embed = new EmbedBuilder()
                .setColor("Blue")
                .setTitle("🛒 UFL Bank Shop")
                .setDescription(
                    "Purchase items using your available currency."
                );

            for (const item of items) {

                const currency =
                    item.currency === "cash"
                        ? "Cash"
                        : "Community Points";

                embed.addFields({
                    name:
                        `${item.emoji} ${item.name}`,
                    value:
                        `${item.description}\n` +
                        `💰 Price: **${item.currency === "cash"
    ? formatMoney(item.price)
    : `${item.price.toLocaleString("en-US")} ${currency}`}**`,
                    inline: false
                });
            }

            return interaction.reply({
                embeds: [embed]
            });

        } catch (error) {

            console.error("Shop error:", error);

            return interaction.reply({
                content:
                    "❌ An error occurred while opening the shop.",
                ephemeral: true
            });
        }
    }
};