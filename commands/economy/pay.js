const {
    SlashCommandBuilder,
    EmbedBuilder
} = require("discord.js");

const wallet = require("../../services/walletService");
const settingsService = require("../../services/settingsService");
const transactionService = require("../../services/transactionService");
const { formatMoney } = require("../../utils/formatMoney");


module.exports = {

    data: new SlashCommandBuilder()

        .setName("pay")

        .setDescription(
            "Send cash or Training Tokens to another user."
        )

        // ==========================================
        // USER
        // ==========================================

        .addUserOption(option =>
            option
                .setName("user")
                .setDescription("User to pay")
                .setRequired(true)
        )

        // ==========================================
        // CURRENCY
        // ==========================================

        .addStringOption(option =>
            option
                .setName("currency")
                .setDescription("Currency to send")
                .setRequired(true)
                .addChoices(
                    {
                        name: "💶 Cash",
                        value: "cash"
                    },
                    {
                        name: "🎟️ Training Tokens",
                        value: "trainingTokens"
                    }
                )
        )

        // ==========================================
        // AMOUNT
        // ==========================================

        .addIntegerOption(option =>
            option
                .setName("amount")
                .setDescription("Amount to send")
                .setRequired(true)
                .setMinValue(1)
        ),


    async execute(interaction) {

        const receiver =
            interaction.options.getUser("user");

        const currency =
            interaction.options.getString("currency");

        const amount =
            interaction.options.getInteger("amount");


        try {

            // ==========================================
            // SERVER SETTINGS
            // ==========================================

            const settings =
                await settingsService.getSettings(
                    interaction.guild.id
                );


            // ==========================================
            // ECONOMY CHECK
            // ==========================================

            if (!settings.economyEnabled) {

                return interaction.reply({

                    content:
                        "❌ The economy is currently disabled on this server.",

                    ephemeral: true
                });
            }


            // ==========================================
            // CASH ENABLED CHECK
            // ==========================================

            if (
                currency === "cash" &&
                !settings.cashEnabled
            ) {

                return interaction.reply({

                    content:
                        "❌ Cash transactions are currently disabled on this server.",

                    ephemeral: true
                });
            }


            // ==========================================
            // PREVENT SELF PAYMENT
            // ==========================================

            if (
                receiver.id ===
                interaction.user.id
            ) {

                return interaction.reply({

                    content:
                        "❌ You cannot pay yourself.",

                    ephemeral: true
                });
            }


            // ==========================================
            // ALLOW PAYING THE BOT
            // ==========================================

            // Bots are allowed here because
            // UFL Bank itself can receive payments.

            // ==========================================
            // CASH PAYMENT
            // ==========================================

            if (currency === "cash") {

                const result =
                    await wallet.transferCash(
                        interaction.user.id,
                        receiver.id,
                        amount
                    );


                // Record transaction

                await transactionService.createTransaction({

                    type: "PAY",

                    guildId:
                        interaction.guild.id,

                    fromUserId:
                        interaction.user.id,

                    toUserId:
                        receiver.id,

                    amount:
                        amount,

                    currency:
                        "cash",

                    quantity:
                        1
                });


                const embed =
                    new EmbedBuilder()

                        .setColor("Green")

                        .setTitle(
                            "💸 Cash Transfer Successful"
                        )

                        .addFields(

                            {
                                name: "Sender",
                                value:
                                    interaction.user.toString(),
                                inline: true
                            },

                            {
                                name: "Receiver",
                                value:
                                    receiver.toString(),
                                inline: true
                            },

                            {
                                name: "Amount",
                                value:
                                    formatMoney(amount),
                                inline: false
                            },

                            {
                                name:
                                    "Your Remaining Balance",
                                value:
                                    formatMoney(
                                        result.sender.cash
                                    ),
                                inline: false
                            }

                        )

                        .setTimestamp();


                return interaction.reply({

                    embeds: [embed]

                });
            }


            // ==========================================
            // TRAINING TOKEN PAYMENT
            // ==========================================

            if (
                currency === "trainingTokens"
            ) {

                const result =
                    await wallet.transferTT(
                        interaction.user.id,
                        receiver.id,
                        amount
                    );


                // Record transaction

                await transactionService.createTransaction({

                    type: "PAY",

                    guildId:
                        interaction.guild.id,

                    fromUserId:
                        interaction.user.id,

                    toUserId:
                        receiver.id,

                    amount:
                        amount,

                    currency:
                        "trainingTokens",

                    quantity:
                        amount
                });


                const embed =
                    new EmbedBuilder()

                        .setColor("Green")

                        .setTitle(
                            "🎟️ Training Token Payment Successful"
                        )

                        .addFields(

                            {
                                name: "Sender",
                                value:
                                    interaction.user.toString(),
                                inline: true
                            },

                            {
                                name: "Receiver",
                                value:
                                    receiver.toString(),
                                inline: true
                            },

                            {
                                name: "Amount",
                                value:
                                    `🎟️ ${amount.toLocaleString("en-US")} Training Token${amount !== 1 ? "s" : ""}`,
                                inline: false
                            },

                            {
                                name:
                                    "Your Remaining Training Tokens",
                                value:
                                    `🎟️ ${result.sender.trainingTokens.toLocaleString("en-US")}`,
                                inline: false
                            }

                        )

                        .setTimestamp();


                return interaction.reply({

                    embeds: [embed]

                });
            }


        } catch (err) {

            console.error(
                "Pay error:",
                err
            );


            return interaction.reply({

                content:
                    `❌ ${err.message}`,

                ephemeral: true
            });
        }
    }
};