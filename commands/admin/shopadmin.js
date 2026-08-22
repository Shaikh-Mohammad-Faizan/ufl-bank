const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    EmbedBuilder
} = require("discord.js");

const shopService = require("../../services/shopService");
const { formatMoney } = require("../../utils/formatMoney");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("shopadmin")
        .setDescription("Manage the UFL Bank shop.")
        .setDefaultMemberPermissions(
            PermissionFlagsBits.Administrator.toString()
        )

        // LIST
        .addSubcommand(subcommand =>
            subcommand
                .setName("list")
                .setDescription("View all shop items.")
        )

        // ADD
        .addSubcommand(subcommand =>
            subcommand
                .setName("add")
                .setDescription("Add an item to the shop.")
                .addStringOption(option =>
                    option
                        .setName("name")
                        .setDescription("Name of the item")
                        .setRequired(true)
                )
                .addStringOption(option =>
                    option
                        .setName("description")
                        .setDescription("Description of the item")
                        .setRequired(true)
                )
                .addStringOption(option =>
                    option
                        .setName("emoji")
                        .setDescription("Emoji for the item")
                        .setRequired(true)
                )
                .addIntegerOption(option =>
                    option
                        .setName("price")
                        .setDescription("Price of the item")
                        .setRequired(true)
                        .setMinValue(1)
                )
                .addStringOption(option =>
                    option
                        .setName("currency")
                        .setDescription("Currency used to purchase the item")
                        .setRequired(true)
                        .addChoices(
                            {
                                name: "Cash",
                                value: "cash"
                            },
                            {
                                name: "Community Points",
                                value: "communityPoints"
                            }
                        )
                )
        )

        // REMOVE
        .addSubcommand(subcommand =>
            subcommand
                .setName("remove")
                .setDescription("Remove an item from the shop.")
                .addStringOption(option =>
                    option
                        .setName("name")
                        .setDescription("Item to remove")
                        .setRequired(true)
                        .setAutocomplete(true)
                )
        )

        // EDIT
        .addSubcommand(subcommand =>
            subcommand
                .setName("edit")
                .setDescription("Edit an existing shop item.")
                .addStringOption(option =>
                    option
                        .setName("name")
                        .setDescription("Item to edit")
                        .setRequired(true)
                        .setAutocomplete(true)
                )
                .addStringOption(option =>
                    option
                        .setName("newname")
                        .setDescription("New item name")
                        .setRequired(false)
                )
                .addStringOption(option =>
                    option
                        .setName("description")
                        .setDescription("New description")
                        .setRequired(false)
                )
                .addStringOption(option =>
                    option
                        .setName("emoji")
                        .setDescription("New emoji")
                        .setRequired(false)
                )
                .addIntegerOption(option =>
                    option
                        .setName("price")
                        .setDescription("New price")
                        .setRequired(false)
                        .setMinValue(1)
                )
                .addStringOption(option =>
                    option
                        .setName("currency")
                        .setDescription("New currency")
                        .setRequired(false)
                        .addChoices(
                            {
                                name: "Cash",
                                value: "cash"
                            },
                            {
                                name: "Community Points",
                                value: "communityPoints"
                            }
                        )
                )
        )

        // TOGGLE
        .addSubcommand(subcommand =>
            subcommand
                .setName("toggle")
                .setDescription("Enable or disable a shop item.")
                .addStringOption(option =>
                    option
                        .setName("name")
                        .setDescription("Item to enable/disable")
                        .setRequired(true)
                        .setAutocomplete(true)
                )
        ),

    async autocomplete(interaction) {

        try {

            const focusedOption =
                interaction.options.getFocused(true);

            const focusedValue =
                focusedOption.value.toLowerCase();

            const items =
                await shopService.getAllItemsIncludingDisabled();

            const filtered = items
                .filter(item =>
                    item.name
                        .toLowerCase()
                        .includes(focusedValue)
                )
                .slice(0, 25);

            await interaction.respond(
                filtered.map(item => ({
                    name:
                        `${item.emoji} ${item.name}` +
                        ` ${item.buyable ? "🟢" : "🔴"}`,
                    value: item.name
                }))
            );

        } catch (error) {

            console.error(
                "Shop admin autocomplete error:",
                error
            );

            await interaction.respond([]);
        }
    },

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
            // LIST
            // =========================

            if (subcommand === "list") {

                const items =
                    await shopService.getAllItemsIncludingDisabled();

                if (items.length === 0) {
                    return interaction.reply({
                        content: "🛒 The shop is empty.",
                        ephemeral: true
                    });
                }

                const embed = new EmbedBuilder()
                    .setColor("Blue")
                    .setTitle("🛒 UFL Bank Shop Items");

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
                            `💰 Price: **${formatMoney(item.price)} ${currency}**\n` +
                            `📊 Status: **${item.buyable ? "🟢 Available" : "🔴 Disabled"}**`,
                        inline: false
                    });
                }

                return interaction.reply({
                    embeds: [embed],
                    ephemeral: true
                });
            }

            // =========================
            // ADD
            // =========================

            if (subcommand === "add") {

                const name =
                    interaction.options.getString("name");

                const description =
                    interaction.options.getString("description");

                const emoji =
                    interaction.options.getString("emoji");

                const price =
                    interaction.options.getInteger("price");

                const currency =
                    interaction.options.getString("currency");

                const existing =
                    await shopService.getItemByName(name);

                if (existing) {
                    return interaction.reply({
                        content:
                            "❌ An item with that name already exists.",
                        ephemeral: true
                    });
                }

                const item =
    await shopService.createItem({
        name,
        description,
        emoji,
        price,
        currency,
        rewardType: "trainingTokens"
    });

                return interaction.reply({
                    content:
                        `✅ **${item.name}** has been added to the shop.\n\n` +
                        `${item.emoji} Price: **${formatMoney(item.price)}**\n` +
                        `💳 Currency: **${
                            currency === "cash"
                                ? "Cash"
                                : "Community Points"
                        }**`,
                    ephemeral: true
                });
            }

            // =========================
            // REMOVE
            // =========================

            if (subcommand === "remove") {

                const name =
                    interaction.options.getString("name");

                const item =
                    await shopService.getItemByName(name);

                if (!item) {
                    return interaction.reply({
                        content:
                            "❌ That shop item does not exist.",
                        ephemeral: true
                    });
                }

                await shopService.deleteItem(item._id);

                return interaction.reply({
                    content:
                        `🗑️ **${item.name}** has been removed from the shop.`,
                    ephemeral: true
                });
            }

            // =========================
            // EDIT
            // =========================

            if (subcommand === "edit") {

                const name =
                    interaction.options.getString("name");

                const item =
                    await shopService.getItemByName(name);

                if (!item) {
                    return interaction.reply({
                        content:
                            "❌ That shop item does not exist.",
                        ephemeral: true
                    });
                }

                const updates = {};

                const newName =
                    interaction.options.getString("newname");

                const description =
                    interaction.options.getString("description");

                const emoji =
                    interaction.options.getString("emoji");

                const price =
                    interaction.options.getInteger("price");

                const currency =
                    interaction.options.getString("currency");

                if (newName) updates.name = newName;
                if (description) updates.description = description;
                if (emoji) updates.emoji = emoji;
                if (price !== null) updates.price = price;
                if (currency) updates.currency = currency;

                if (Object.keys(updates).length === 0) {
                    return interaction.reply({
                        content:
                            "❌ You must provide at least one field to edit.",
                        ephemeral: true
                    });
                }

                const updatedItem =
                    await shopService.updateItem(
                        item._id,
                        updates
                    );

                return interaction.reply({
                    content:
                        `✅ **${updatedItem.name}** has been updated successfully.`,
                    ephemeral: true
                });
            }

            // =========================
            // TOGGLE
            // =========================

            if (subcommand === "toggle") {

                const name =
                    interaction.options.getString("name");

                const item =
                    await shopService.getItemByName(name);

                if (!item) {
                    return interaction.reply({
                        content:
                            "❌ That shop item does not exist.",
                        ephemeral: true
                    });
                }

                const updatedItem =
                    await shopService.toggleItem(item._id);

                return interaction.reply({
                    content:
                        `${updatedItem.buyable ? "🟢" : "🔴"} **${updatedItem.name}** is now ` +
                        `**${updatedItem.buyable ? "enabled" : "disabled"}**.`,
                    ephemeral: true
                });
            }

        } catch (error) {

            console.error(
                "Shop admin error:",
                error
            );

            return interaction.reply({
                content:
                    `❌ ${error.message}`,
                ephemeral: true
            });
        }
    }
};