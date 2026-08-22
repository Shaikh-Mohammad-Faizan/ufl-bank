const {
    SlashCommandBuilder,
    PermissionFlagsBits
} = require("discord.js");

const wallet = require("../../services/walletService");
const transactionService = require("../../services/transactionService");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("manage")
        .setDescription("Manage a user's economy.")

        .setDefaultMemberPermissions(
            PermissionFlagsBits.Administrator
        )

        // ADD
        .addSubcommand(sub =>
            sub
                .setName("add")
                .setDescription("Add currency")
                .addUserOption(option =>
                    option
                        .setName("user")
                        .setDescription("Select a user")
                        .setRequired(true)
                )
                .addStringOption(option =>
                    option
                        .setName("currency")
                        .setDescription("Select currency")
                        .setRequired(true)
                        .addChoices(
                            { name: "Cash", value: "cash" },
                            { name: "Community Points", value: "cp" },
                            { name: "Training Tokens", value: "tt" }
                        )
                )
                .addIntegerOption(option =>
                    option
                        .setName("amount")
                        .setDescription("Amount")
                        .setRequired(true)
                        .setMinValue(1)
                )
        )

        // REMOVE
        .addSubcommand(sub =>
            sub
                .setName("remove")
                .setDescription("Remove currency")
                .addUserOption(option =>
                    option
                        .setName("user")
                        .setDescription("Select a user")
                        .setRequired(true)
                )
                .addStringOption(option =>
                    option
                        .setName("currency")
                        .setDescription("Select currency")
                        .setRequired(true)
                        .addChoices(
                            { name: "Cash", value: "cash" },
                            { name: "Community Points", value: "cp" },
                            { name: "Training Tokens", value: "tt" }
                        )
                )
                .addIntegerOption(option =>
                    option
                        .setName("amount")
                        .setDescription("Amount")
                        .setRequired(true)
                        .setMinValue(1)
                )
        )

        // SET
        .addSubcommand(sub =>
            sub
                .setName("set")
                .setDescription("Set currency")
                .addUserOption(option =>
                    option
                        .setName("user")
                        .setDescription("Select a user")
                        .setRequired(true)
                )
                .addStringOption(option =>
                    option
                        .setName("currency")
                        .setDescription("Select currency")
                        .setRequired(true)
                        .addChoices(
                            { name: "Cash", value: "cash" },
                            { name: "Community Points", value: "cp" },
                            { name: "Training Tokens", value: "tt" }
                        )
                )
                .addIntegerOption(option =>
                    option
                        .setName("amount")
                        .setDescription("Amount")
                        .setRequired(true)
                        .setMinValue(0)
                )
        ),

    async execute(interaction) {

        const subcommand =
            interaction.options.getSubcommand();

        const user =
            interaction.options.getUser("user");

        const currency =
            interaction.options.getString("currency");

        const amount =
            interaction.options.getInteger("amount");

        try {

            // =========================
            // ADD
            // =========================

            if (subcommand === "add") {

                if (currency === "cash") {
                    await wallet.addCash(user.id, amount);

                    await transactionService.createTransaction({
                        type: "ADMIN_ADD_CASH",
                        guildId: interaction.guild.id,
                        toUserId: user.id,
                        amount: amount,
                        currency: "cash"
                    });
                }

                if (currency === "cp") {
                    await wallet.addCP(user.id, amount);

                    await transactionService.createTransaction({
                        type: "ADMIN_ADD_CP",
                        guildId: interaction.guild.id,
                        toUserId: user.id,
                        amount: amount,
                        currency: "communityPoints"
                    });
                }

                if (currency === "tt") {
                    await wallet.addTT(user.id, amount);

                    await transactionService.createTransaction({
                        type: "ADMIN_ADD_TT",
                        guildId: interaction.guild.id,
                        toUserId: user.id,
                        amount: amount,
                        currency: "trainingTokens"
                    });
                }

                return interaction.reply(
                    `✅ Added **${amount.toLocaleString("en-US")}** ${currency.toUpperCase()} to ${user}.`
                );
            }

            // =========================
            // REMOVE
            // =========================

            if (subcommand === "remove") {

                if (currency === "cash") {
                    await wallet.removeCash(user.id, amount);

                    await transactionService.createTransaction({
                        type: "ADMIN_REMOVE_CASH",
                        guildId: interaction.guild.id,
                        fromUserId: user.id,
                        amount: amount,
                        currency: "cash"
                    });
                }

                if (currency === "cp") {
                    await wallet.removeCP(user.id, amount);

                    await transactionService.createTransaction({
                        type: "ADMIN_REMOVE_CP",
                        guildId: interaction.guild.id,
                        fromUserId: user.id,
                        amount: amount,
                        currency: "communityPoints"
                    });
                }

                if (currency === "tt") {
                    await wallet.removeTT(user.id, amount);

                    await transactionService.createTransaction({
                        type: "ADMIN_REMOVE_TT",
                        guildId: interaction.guild.id,
                        fromUserId: user.id,
                        amount: amount,
                        currency: "trainingTokens"
                    });
                }

                return interaction.reply(
                    `➖ Removed **${amount.toLocaleString("en-US")}** ${currency.toUpperCase()} from ${user}.`
                );
            }

            // =========================
            // SET
            // =========================

            if (subcommand === "set") {

                if (currency === "cash") {
                    await wallet.setCash(user.id, amount);
                }

                if (currency === "cp") {
                    await wallet.setCP(user.id, amount);
                }

                if (currency === "tt") {
                    await wallet.setTT(user.id, amount);
                }

                return interaction.reply(
                    `📝 Set ${user}'s ${currency.toUpperCase()} to **${amount.toLocaleString("en-US")}**.`
                );
            }

        } catch (err) {

            console.error(err);

            return interaction.reply({
                content: `❌ ${err.message}`,
                ephemeral: true
            });
        }
    }
};