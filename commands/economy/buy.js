const {
    SlashCommandBuilder,
    EmbedBuilder
} = require("discord.js");

const shopService = require("../../services/shopService");
const wallet = require("../../services/walletService");
const settingsService = require("../../services/settingsService");
const transactionService = require("../../services/transactionService");
const { formatMoney } = require("../../utils/formatMoney");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("buy")
        .setDescription("Purchase an item from the UFL Bank Shop.")
        .addStringOption(option =>
            option
                .setName("item")
                .setDescription("Select an item to purchase")
                .setRequired(true)
                .setAutocomplete(true)
        )
        .addIntegerOption(option =>
            option
                .setName("quantity")
                .setDescription("Number of items to purchase")
                .setRequired(true)
                .setMinValue(1)
        ),

    async autocomplete(interaction) {

        try {

            const focusedValue =
                interaction.options.getFocused().toLowerCase();

            const items = await shopService.getAllItems();

            const filtered = items
                .filter(item =>
                    item.buyable &&
                    item.name.toLowerCase().includes(focusedValue)
                )
                .slice(0, 25);

            await interaction.respond(
                filtered.map(item => ({
                    name: `${item.emoji} ${item.name} — ${formatMoney(item.price)}`,
                    value: item.name
                }))
            );

        } catch (error) {

            console.error("Autocomplete error:", error);

            await interaction.respond([]);
        }
    },

    async execute(interaction) {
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

if (!settings.purchasesEnabled) {
    return interaction.reply({
        content:
            "❌ Shop purchases are currently disabled on this server.",
        ephemeral: true
    });
}
        const itemName = interaction.options.getString("item");
        const quantity = interaction.options.getInteger("quantity");

        try {

            const item = await shopService.getItemByName(itemName);

            if (!item || !item.buyable) {
                return interaction.reply({
                    content: "❌ That item is not available in the shop.",
                    ephemeral: true
                });
            }

            const totalCost = item.price * quantity;

            const user = await wallet.getUser(interaction.user.id);

            if (item.currency === "cash") {

    if (!settings.cashEnabled) {
        return interaction.reply({
            content:
                "❌ Cash transactions are currently disabled on this server.",
            ephemeral: true
        });
    }

    if (user.cash < totalCost) {
        return interaction.reply({
            content:
                `❌ You don't have enough cash.\n\n` +
                `Required: **${formatMoney(totalCost)}**\n` +
`Your Balance: **${formatMoney(user.cash)}**`,
            ephemeral: true
        });
    }
} else if (item.currency === "communityPoints") {

    if (!settings.communityPointsEnabled) {
        return interaction.reply({
            content:
                "❌ Community Points transactions are currently disabled on this server.",
            ephemeral: true
        });
    }

    if (user.communityPoints < totalCost) {
                    return interaction.reply({
                        content:
                            `❌ You don't have enough Community Points.\n\n` +
                            `Required: **${totalCost.toLocaleString()} CP**\n` +
                            `Your Balance: **${user.communityPoints.toLocaleString()} CP**`,
                        ephemeral: true
                    });
                }

            } else {
                return interaction.reply({
                    content: "❌ This item's currency is not supported.",
                    ephemeral: true
                });
            }

            if (item.currency === "cash") {
                await wallet.removeCash(
                    interaction.user.id,
                    totalCost
                );
            }

            if (item.currency === "communityPoints") {
                await wallet.removeCP(
                    interaction.user.id,
                    totalCost
                );
            }

            if (item.rewardType === "trainingTokens") {

    await wallet.addTT(
        interaction.user.id,
        quantity
    );
    await transactionService.createTransaction({
    type: "SHOP_PURCHASE",
    guildId: interaction.guild.id,
    fromUserId: interaction.user.id,
    amount: totalCost,
    currency: item.currency,
    itemName: item.name,
    quantity: quantity
});

} else {

    return interaction.reply({
        content:
            "❌ This item's reward type is not supported yet.",
        ephemeral: true
    });
}

            const updatedUser =
                await wallet.getUser(interaction.user.id);

            let remainingBalance;

            if (item.currency === "cash") {
                remainingBalance =
    formatMoney(updatedUser.cash);
            } else {
                remainingBalance =
                    `${updatedUser.communityPoints.toLocaleString()} CP`;
            }

            const embed = new EmbedBuilder()
                .setColor("Green")
                .setTitle("🛒 Purchase Successful")
                .addFields(
                    {
                        name: "📦 Item",
                        value: `${item.emoji} ${item.name}`,
                        inline: true
                    },
                    {
                        name: "🔢 Quantity",
                        value: quantity.toLocaleString(),
                        inline: true
                    },
                    {
                        name: "💰 Total Cost",
                        value:
                            item.currency === "cash"
                                ? formatMoney(totalCost)
                                : `${totalCost.toLocaleString()} CP`,
                        inline: false
                    },
                    {
                        name: "💳 Remaining Balance",
                        value: remainingBalance,
                        inline: false
                    }
                )
                .setFooter({
                    text: "Thank you for shopping at UFL Bank."
                })
                .setTimestamp();

            await interaction.reply({
                embeds: [embed]
            });

        } catch (error) {

            console.error(error);

            await interaction.reply({
                content: `❌ ${error.message}`,
                ephemeral: true
            });
        }
    }
};