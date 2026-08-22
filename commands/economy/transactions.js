const {
    SlashCommandBuilder,
    EmbedBuilder
} = require("discord.js");

const transactionService = require("../../services/transactionService");
const {
    formatMoney,
    formatNumber
} = require("../../utils/formatMoney");


module.exports = {

    data: new SlashCommandBuilder()

        .setName("transactions")

        .setDescription(
            "View recent transaction history."
        )

        .addUserOption(option =>
            option
                .setName("user")
                .setDescription(
                    "View another user's transaction history."
                )
                .setRequired(false)
        ),


    async execute(interaction) {

        try {

            // ==========================================
            // USER TO VIEW
            // ==========================================

            const selectedUser =
                interaction.options.getUser("user");

            const userId =
                selectedUser
                    ? selectedUser.id
                    : interaction.user.id;


            // ==========================================
            // GET TRANSACTIONS
            // ==========================================

            const transactions =
                await transactionService.getUserTransactions(
                    userId,
                    20
                );


            if (transactions.length === 0) {

                return interaction.reply({

                    content:
                        selectedUser
                            ? `📜 ${selectedUser} doesn't have any transactions yet.`
                            : "📜 You don't have any transactions yet."

                });
            }


            // ==========================================
            // EMBED
            // ==========================================

            const embed =
                new EmbedBuilder()
                    .setColor("Blue")
                    .setTitle(
                        selectedUser
                            ? `📜 ${selectedUser.username}'s Transaction History`
                            : "📜 Transaction History"
                    )
                    .setDescription(
                        `Showing the latest ${transactions.length} transaction(s).`
                    );


            // ==========================================
            // TRANSACTIONS
            // ==========================================

            for (const transaction of transactions) {

                let title = "📜 Transaction";
                let details = "";


                // ======================================
// PAY
// ======================================

if (transaction.type === "PAY") {

    const isSender =
        transaction.fromUserId === userId;


    // ==================================
    // TRAINING TOKEN PAYMENT
    // ==================================

    if (
        transaction.currency === "trainingTokens"
    ) {

        if (isSender) {

            title =
                "🎟️ Training Tokens Sent";

            details =
                `To: <@${transaction.toUserId}>\n` +
                `Amount: **${formatNumber(
                    transaction.quantity || transaction.amount
                )} Training Token${
                    (transaction.quantity || transaction.amount) !== 1
                        ? "s"
                        : ""
                }**`;

        } else {

            title =
                "🎟️ Training Tokens Received";

            details =
                `From: <@${transaction.fromUserId}>\n` +
                `Amount: **${formatNumber(
                    transaction.quantity || transaction.amount
                )} Training Token${
                    (transaction.quantity || transaction.amount) !== 1
                        ? "s"
                        : ""
                }**`;
        }
    }


    // ==================================
    // CASH PAYMENT
    // ==================================

    else {

        if (isSender) {

            title =
                "💸 Payment Sent";

            details =
                `To: <@${transaction.toUserId}>\n` +
                `Amount: **${formatMoney(
                    transaction.amount
                )}**`;

        } else {

            title =
                "💰 Payment Received";

            details =
                `From: <@${transaction.fromUserId}>\n` +
                `Amount: **${formatMoney(
                    transaction.amount
                )}**`;
        }
    }
}


                // ======================================
                // SHOP PURCHASE
                // ======================================

                else if (
                    transaction.type === "SHOP_PURCHASE"
                ) {

                    title =
                        "🛒 Shop Purchase";

                    details =
                        `Item: **${transaction.itemName || "Unknown"}**\n` +
                        `Quantity: **${transaction.quantity || 1}**\n` +
                        `Cost: **${formatMoney(transaction.amount)}**`;
                }


                // ======================================
                // ADMIN CASH
                // ======================================

                else if (
                    transaction.type === "ADMIN_ADD_CASH"
                ) {

                    title =
                        "➕ Cash Added";

                    details =
                        `Amount: **${formatMoney(transaction.amount)}**`;
                }


                else if (
                    transaction.type === "ADMIN_REMOVE_CASH"
                ) {

                    title =
                        "➖ Cash Removed";

                    details =
                        `Amount: **${formatMoney(transaction.amount)}**`;
                }


                // ======================================
                // COMMUNITY POINTS
                // ======================================

                else if (
                    transaction.type === "ADMIN_ADD_CP"
                ) {

                    title =
                        "⭐ Community Points Added";

                    details =
                        `Amount: **${formatNumber(transaction.amount)} CP**`;
                }


                else if (
                    transaction.type === "ADMIN_REMOVE_CP"
                ) {

                    title =
                        "⭐ Community Points Removed";

                    details =
                        `Amount: **${formatNumber(transaction.amount)} CP**`;
                }


                // ======================================
                // TRAINING TOKENS
                // ======================================

                else if (
                    transaction.type === "ADMIN_ADD_TT"
                ) {

                    title =
                        "🎟️ Training Tokens Added";

                    const quantity =
                        transaction.quantity ||
                        transaction.amount ||
                        0;

                    details =
                        `Amount: **${formatNumber(quantity)} Training Token${quantity !== 1 ? "s" : ""}**`;
                }


                else if (
                    transaction.type === "ADMIN_REMOVE_TT"
                ) {

                    title =
                        "🎟️ Training Tokens Removed";

                    const quantity =
                        transaction.quantity ||
                        transaction.amount ||
                        0;

                    details =
                        `Amount: **${formatNumber(quantity)} Training Token${quantity !== 1 ? "s" : ""}**`;
                }


                // ======================================
                // CP REDEMPTION
                // ======================================

                else if (
                    transaction.type === "REDEEM_CP"
                ) {

                    title =
                        "⭐ Community Points Redeemed";

                    details =
                        `Amount: **${formatNumber(transaction.amount)} CP**`;
                }


                // ======================================
                // TT REDEMPTION
                // ======================================

                else if (
                    transaction.type === "REDEEM_TT"
                ) {

                    title =
                        "🎟️ Training Tokens Redeemed";

                    const quantity =
                        transaction.quantity ||
                        transaction.amount ||
                        0;

                    details =
                        `Amount: **${formatNumber(quantity)} Training Token${quantity !== 1 ? "s" : ""}**`;
                }


                // ======================================
                // GIVEAWAY PRIZE
                // ======================================

                else if (
                    transaction.type === "GIVEAWAY_PRIZE"
                ) {

                    title =
                        "🎉 Giveaway Prize";

                    const quantity =
                        transaction.quantity ||
                        transaction.amount ||
                        0;

                    if (
                        transaction.currency ===
                        "trainingTokens"
                    ) {

                        details =
                            `Prize: **${formatNumber(quantity)} Training Token${quantity !== 1 ? "s" : ""}**`;

                    } else {

                        details =
                            `Prize: **${formatMoney(quantity)}**`;
                    }
                }


                // ======================================
                // CLUB DEPOSIT
                // ======================================

                else if (
                    transaction.type === "CLUB_DEPOSIT"
                ) {

                    title =
                        "🏦 Club Treasury Deposit";

                    details =
                        `Club: **${transaction.itemName || "Club"}**\n` +
                        `Amount: **${formatMoney(transaction.amount)}**`;
                }


                // ======================================
                // CLUB WITHDRAW
                // ======================================

                else if (
                    transaction.type === "CLUB_WITHDRAW"
                ) {

                    title =
                        "💸 Club Treasury Withdrawal";

                    details =
                        `Club: **${transaction.itemName || "Club"}**\n` +
                        `Amount: **${formatMoney(transaction.amount)}**`;
                }


                // ======================================
                // UNKNOWN TRANSACTION
                // ======================================

                else {

                    title =
                        "📜 Transaction";

                    details =
                        `Amount: **${formatNumber(transaction.amount)}**`;
                }


                // ======================================
                // TIMESTAMP
                // ======================================

                const timestamp =
                    `<t:${Math.floor(
                        new Date(
                            transaction.createdAt
                        ).getTime() / 1000
                    )}:R>`;


                embed.addFields({

                    name: title,

                    value:
                        `${details}\n` +
                        `🕐 ${timestamp}`,

                    inline: false
                });
            }


            // ==========================================
            // FOOTER
            // ==========================================

            embed.setFooter({

                text:
                    "UFL Bank • Transaction History"

            });


            // ==========================================
            // SEND
            // ==========================================

            await interaction.reply({

                embeds: [embed]

            });


        } catch (error) {

            console.error(
                "Transaction history error:",
                error
            );


            if (
                interaction.replied ||
                interaction.deferred
            ) {

                return interaction.followUp({

                    content:
                        "❌ Unable to retrieve transaction history.",

                    ephemeral: true

                });

            }


            return interaction.reply({

                content:
                    "❌ Unable to retrieve transaction history.",

                ephemeral: true

            });
        }
    }
};