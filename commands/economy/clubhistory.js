const {
    SlashCommandBuilder,
    EmbedBuilder
} = require("discord.js");

const Transaction = require("../../models/Transaction");
const { formatMoney } = require("../../utils/formatMoney");

module.exports = {

    data: new SlashCommandBuilder()
        .setName("clubhistory")
        .setDescription("View recent club treasury transactions."),

    async execute(interaction) {

        const guildId =
            interaction.guild.id;

        try {

            const transactions =
                await Transaction.find({
                    guildId: guildId,
                    type: {
                        $in: [
                            "CLUB_DEPOSIT",
                            "CLUB_WITHDRAW"
                        ]
                    }
                })
                .sort({
                    createdAt: -1
                })
                .limit(10);

            if (transactions.length === 0) {

                return interaction.reply({
                    content:
                        "📜 No club treasury transactions found.",
                    ephemeral: true
                });
            }

            const description =
                transactions
                    .map((transaction, index) => {

                        const userId =
                            transaction.type === "CLUB_DEPOSIT"
                                ? transaction.fromUserId
                                : transaction.toUserId;

                        const action =
                            transaction.type === "CLUB_DEPOSIT"
                                ? "📥 Deposit"
                                : "📤 Withdrawal";

                        const sign =
                            transaction.type === "CLUB_DEPOSIT"
                                ? "+"
                                : "-";

                        const date =
                            `<t:${Math.floor(
                                new Date(
                                    transaction.createdAt
                                ).getTime() / 1000
                            )}:R>`;

                        return (
                            `**${index + 1}. ${action}**\n` +
                            `👤 <@${userId}>\n` +
                            `💰 ${sign}${formatMoney(transaction.amount)}\n` +
                            `🕒 ${date}`
                        );

                    })
                    .join("\n\n");

            const embed =
                new EmbedBuilder()
                    .setColor("Blue")
                    .setTitle("🏟️ Club Treasury History")
                    .setDescription(description)
                    .setFooter({
                        text:
                            "Showing the latest 10 transactions"
                    })
                    .setTimestamp();

            return interaction.reply({
                embeds: [embed]
            });

        } catch (error) {

            console.error(error);

            return interaction.reply({
                content:
                    `❌ ${error.message}`,
                ephemeral: true
            });
        }
    }
};