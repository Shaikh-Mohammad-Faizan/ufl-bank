const {
    SlashCommandBuilder,
    EmbedBuilder
} = require("discord.js");

const clubService = require("../../services/clubService");
const wallet = require("../../services/walletService");
const transactionService = require("../../services/transactionService");
const { formatMoney } = require("../../utils/formatMoney");


module.exports = {

    data: new SlashCommandBuilder()
        .setName("club")
        .setDescription("Manage and view the club treasury.")


        // ==========================================
        // CREATE
        // ==========================================

        .addSubcommand(sub =>
            sub
                .setName("create")
                .setDescription("Create your own club.")
                .addStringOption(option =>
                    option
                        .setName("name")
                        .setDescription("Club name")
                        .setRequired(true)
                )
        )


        // ==========================================
        // INFO
        // ==========================================

        .addSubcommand(sub =>
            sub
                .setName("info")
                .setDescription("View your club information.")
        )


        // ==========================================
        // DEPOSIT
        // ==========================================

        .addSubcommand(sub =>
            sub
                .setName("deposit")
                .setDescription("Add cash to your club treasury.")
                .addIntegerOption(option =>
                    option
                        .setName("amount")
                        .setDescription("Amount to deposit")
                        .setRequired(true)
                        .setMinValue(1)
                )
        )


        // ==========================================
        // WITHDRAW
        // ==========================================

        .addSubcommand(sub =>
            sub
                .setName("withdraw")
                .setDescription("Withdraw cash from your club treasury.")
                .addIntegerOption(option =>
                    option
                        .setName("amount")
                        .setDescription("Amount to withdraw")
                        .setRequired(true)
                        .setMinValue(1)
                )
        )


        // ==========================================
        // MANAGER
        // ==========================================

        .addSubcommand(sub =>
            sub
                .setName("manager")
                .setDescription("Manage your club managers.")
                .addStringOption(option =>
                    option
                        .setName("action")
                        .setDescription("Choose an action")
                        .setRequired(true)
                        .addChoices(
                            {
                                name: "Add Manager",
                                value: "add"
                            },
                            {
                                name: "Remove Manager",
                                value: "remove"
                            }
                        )
                )
                .addUserOption(option =>
                    option
                        .setName("user")
                        .setDescription("Select a user")
                        .setRequired(true)
                )
        ),


    async execute(interaction) {

        const subcommand =
            interaction.options.getSubcommand();

        const guildId =
            interaction.guild.id;

        const userId =
            interaction.user.id;


        try {

            // ==========================================
            // CREATE CLUB
            // ==========================================

            if (subcommand === "create") {

                const clubName =
                    interaction.options.getString("name");

                const club =
                    await clubService.createClub(
                        guildId,
                        clubName,
                        userId
                    );


                const embed =
                    new EmbedBuilder()
                        .setColor("Green")
                        .setTitle("🏟️ Club Created")
                        .setDescription(
                            `**${club.clubName}** has been created successfully!`
                        )
                        .addFields(
                            {
                                name: "👑 Owner",
                                value: interaction.user.toString(),
                                inline: true
                            },
                            {
                                name: "💰 Treasury",
                                value: "€0",
                                inline: true
                            }
                        )
                        .setFooter({
                            text: "UFL Bank • Club Treasury"
                        })
                        .setTimestamp();


                return interaction.reply({
                    embeds: [embed]
                });
            }


            // ==========================================
            // FIND USER'S CLUB
            // ==========================================

            let club =
                await clubService.getUserClub(
                    guildId,
                    userId
                );


            // ==========================================
            // IF USER DOESN'T OWN A CLUB,
            // CHECK IF THEY ARE A MANAGER
            // ==========================================

            if (!club) {

                club =
                    await clubService.getManagedClub(
                        guildId,
                        userId
                    );
            }


            // ==========================================
            // NO CLUB
            // ==========================================

            if (!club) {

                return interaction.reply({
                    content:
                        "❌ You don't have a club in this server and you aren't a manager of one.\n\nUse `/club create` to create your own club.",
                    ephemeral: true
                });
            }


            // ==========================================
            // CLUB INFO
            // ==========================================

            if (subcommand === "info") {

                const managers =
                    club.managers.length > 0
                        ? club.managers
                            .map(id => `<@${id}>`)
                            .join("\n")
                        : "No managers assigned.";


                const isOwner =
                    club.ownerId === userId;


                const embed =
                    new EmbedBuilder()
                        .setColor("Blue")
                        .setTitle(`🏟️ ${club.clubName}`)
                        .setDescription(
                            isOwner
                                ? "This is your club."
                                : "You are a manager of this club."
                        )
                        .addFields(
                            {
                                name: "💰 Treasury",
                                value: formatMoney(
                                    club.treasury
                                ),
                                inline: true
                            },
                            {
                                name: "👑 Owner",
                                value:
                                    `<@${club.ownerId}>`,
                                inline: true
                            },
                            {
                                name: "👔 Managers",
                                value: managers,
                                inline: false
                            }
                        )
                        .setFooter({
                            text: "UFL Bank • Club Treasury"
                        })
                        .setTimestamp();


                return interaction.reply({
                    embeds: [embed]
                });
            }


            // ==========================================
            // PERMISSION CHECK
            // ==========================================

            const hasPermission =
                await clubService.isManager(
                    guildId,
                    userId
                );


            if (!hasPermission) {

                return interaction.reply({
                    content:
                        "❌ You must be the club owner or a club manager to perform this action.",
                    ephemeral: true
                });
            }


            // ==========================================
            // DEPOSIT
            // ==========================================

            if (subcommand === "deposit") {

                const amount =
                    interaction.options.getInteger(
                        "amount"
                    );


                // Remove money from user's wallet
                await wallet.removeCash(
                    userId,
                    amount
                );


                try {

                    // Add money to the correct club
                    await clubService.addTreasury(
                        guildId,
                        club.ownerId,
                        amount
                    );


                    // Transaction
                    await transactionService.createTransaction({

                        type: "CLUB_DEPOSIT",

                        guildId: guildId,

                        fromUserId: userId,

                        toUserId: null,

                        amount: amount,

                        currency: "cash",

                        itemName: club.clubName,

                        quantity: 1

                    });


                } catch (error) {

                    // Refund user if treasury transaction fails
                    await wallet.addCash(
                        userId,
                        amount
                    );

                    throw error;
                }


                return interaction.reply({

                    content:
                        `🏦 You deposited **${formatMoney(amount)}** into **${club.clubName}** treasury.`

                });
            }


            // ==========================================
            // WITHDRAW
            // ==========================================

            if (subcommand === "withdraw") {

                const amount =
                    interaction.options.getInteger(
                        "amount"
                    );


                // Remove money from club first
                await clubService.removeTreasury(
                    guildId,
                    club.ownerId,
                    amount
                );


                try {

                    // Give money to user
                    await wallet.addCash(
                        userId,
                        amount
                    );


                    // Transaction
                    await transactionService.createTransaction({

                        type: "CLUB_WITHDRAW",

                        guildId: guildId,

                        fromUserId: null,

                        toUserId: userId,

                        amount: amount,

                        currency: "cash",

                        itemName: club.clubName,

                        quantity: 1

                    });


                } catch (error) {

                    // Refund club treasury if transaction fails
                    await clubService.addTreasury(
                        guildId,
                        club.ownerId,
                        amount
                    );

                    throw error;
                }


                return interaction.reply({

                    content:
                        `💸 You withdrew **${formatMoney(amount)}** from **${club.clubName}** treasury.`

                });
            }


            // ==========================================
            // MANAGER MANAGEMENT
            // ==========================================

            if (subcommand === "manager") {

                // Only owner can manage managers
                if (club.ownerId !== userId) {

                    return interaction.reply({
                        content:
                            "❌ Only the club owner can manage club managers.",
                        ephemeral: true
                    });
                }


                const action =
                    interaction.options.getString(
                        "action"
                    );


                const targetUser =
                    interaction.options.getUser(
                        "user"
                    );


                // ==========================================
                // ADD MANAGER
                // ==========================================

                if (action === "add") {

                    if (
                        targetUser.id === club.ownerId
                    ) {

                        return interaction.reply({
                            content:
                                "❌ The club owner is already a manager.",
                            ephemeral: true
                        });
                    }


                    await clubService.addManager(
                        guildId,
                        club.ownerId,
                        targetUser.id
                    );


                    return interaction.reply({

                        content:
                            `👔 ${targetUser} has been added as a manager of **${club.clubName}**.`

                    });
                }


                // ==========================================
                // REMOVE MANAGER
                // ==========================================

                if (action === "remove") {

                    await clubService.removeManager(
                        guildId,
                        club.ownerId,
                        targetUser.id
                    );


                    return interaction.reply({

                        content:
                            `👔 ${targetUser} has been removed as a manager of **${club.clubName}**.`

                    });
                }
            }


        } catch (error) {

            console.error(error);


            if (
                interaction.replied ||
                interaction.deferred
            ) {

                return interaction.followUp({

                    content:
                        `❌ ${error.message}`,

                    ephemeral: true

                });

            }


            return interaction.reply({

                content:
                    `❌ ${error.message}`,

                ephemeral: true

            });
        }
    }
};