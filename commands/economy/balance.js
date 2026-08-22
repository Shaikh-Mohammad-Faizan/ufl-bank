const {
    SlashCommandBuilder,
    EmbedBuilder
} = require("discord.js");

const wallet = require("../../services/walletService");
const { formatMoney } = require("../../utils/formatMoney");

module.exports = {

    data: new SlashCommandBuilder()
        .setName("balance")
        .setDescription("View a user's bank balance.")

        .addUserOption(option =>
            option
                .setName("user")
                .setDescription("User whose balance you want to view")
                .setRequired(false)
        ),


    async execute(interaction) {

        try {

            // ==========================================
            // GET SELECTED USER
            // ==========================================

            const selectedUser =
                interaction.options.getUser("user");


            // If no user is selected,
            // show the balance of the person
            // using the command.

            const targetUser =
                selectedUser || interaction.user;


            // ==========================================
            // GET WALLET
            // ==========================================

            const user =
                await wallet.getUser(
                    targetUser.id
                );


            // ==========================================
            // CREATE EMBED
            // ==========================================

            const embed =
                new EmbedBuilder()

                    .setTitle("🏦 UFL Bank")

                    .setColor("Green")

                    .addFields(

                        {
                            name: "👤 User",
                            value: targetUser.toString(),
                            inline: false
                        },

                        {
                            name: "💶 Cash",
                            value:
                                formatMoney(
                                    user.cash
                                ),
                            inline: true
                        },

                        {
                            name: "🌐 Community Points",
                            value:
                                Number(
                                    user.communityPoints || 0
                                ).toLocaleString("en-US"),
                            inline: true
                        },

                        {
                            name: "🎟️ Training Tokens",
                            value:
                                Number(
                                    user.trainingTokens || 0
                                ).toLocaleString("en-US"),
                            inline: true
                        }

                    )

                    .setFooter({
                        text:
                            "UFL Bank • Public Balance"
                    })

                    .setTimestamp();


            // ==========================================
            // SEND
            // ==========================================

            await interaction.reply({

                embeds: [embed]

            });


        } catch (error) {

            console.error(
                "Balance error:",
                error
            );


            if (
                interaction.replied ||
                interaction.deferred
            ) {

                return interaction.followUp({

                    content:
                        "❌ Unable to retrieve the user's balance.",

                    ephemeral: true

                });

            }


            return interaction.reply({

                content:
                    "❌ Unable to retrieve the user's balance.",

                ephemeral: true

            });
        }
    }
};