const { EmbedBuilder } = require("discord.js");

const giveawayService = require("../services/giveawayService");

module.exports = {
    name: "interactionCreate",

    async execute(interaction) {

        // ==========================================
        // HANDLE GIVEAWAY BUTTONS
        // ==========================================

        if (interaction.isButton()) {

            if (interaction.customId === "giveaway_enter") {

                try {

                    const giveaway =
                        await giveawayService.getGiveaway(
                            interaction.message.id
                        );

                    if (!giveaway) {
                        return interaction.reply({
                            content:
                                "❌ This giveaway no longer exists.",
                            ephemeral: true
                        });
                    }

                    if (giveaway.ended) {
                        return interaction.reply({
                            content:
                                "❌ This giveaway has already ended.",
                            ephemeral: true
                        });
                    }

                    if (new Date() >= giveaway.endsAt) {
                        return interaction.reply({
                            content:
                                "❌ This giveaway has ended.",
                            ephemeral: true
                        });
                    }

                    // Check if user already entered
                    if (
                        giveaway.participants.includes(
                            interaction.user.id
                        )
                    ) {
                        return interaction.reply({
                            content:
                                "⚠️ You are already entered in this giveaway.",
                            ephemeral: true
                        });
                    }

                    // Add participant
                    const updatedGiveaway =
                        await giveawayService.addParticipant(
                            interaction.message.id,
                            interaction.user.id
                        );

                    if (!updatedGiveaway) {
                        return interaction.reply({
                            content:
                                "❌ Unable to enter the giveaway.",
                            ephemeral: true
                        });
                    }

                    // Update participant count
                    const originalEmbed =
                        interaction.message.embeds[0];

                    if (originalEmbed) {

                        const updatedEmbed =
                            EmbedBuilder.from(originalEmbed);

                        const participantField =
                            updatedEmbed.data.fields?.find(
                                field =>
                                    field.name === "👥 Participants"
                            );

                        if (participantField) {

                            participantField.value =
                                updatedGiveaway
                                    .participants
                                    .length
                                    .toString();
                        }

                        await interaction.message.edit({
                            embeds: [updatedEmbed]
                        });
                    }

                    return interaction.reply({
                        content:
                            "🎉 You have successfully entered the giveaway!",
                        ephemeral: true
                    });

                } catch (error) {

                    console.error(
                        "Giveaway button error:",
                        error
                    );

                    if (!interaction.replied) {
                        return interaction.reply({
                            content:
                                "❌ Something went wrong while entering the giveaway.",
                            ephemeral: true
                        });
                    }
                }
            }

            return;
        }


        // ==========================================
        // HANDLE AUTOCOMPLETE
        // ==========================================

        if (interaction.isAutocomplete()) {

            const command =
                interaction.client.commands.get(
                    interaction.commandName
                );

            if (!command || !command.autocomplete) return;

            try {

                await command.autocomplete(interaction);

            } catch (error) {

                console.error(
                    "Autocomplete error:",
                    error
                );

                if (!interaction.responded) {
                    await interaction.respond([]);
                }
            }

            return;
        }


        // ==========================================
        // HANDLE SLASH COMMANDS
        // ==========================================

        if (!interaction.isChatInputCommand()) return;

        const command =
            interaction.client.commands.get(
                interaction.commandName
            );

        if (!command) return;

        try {

            await command.execute(interaction);

        } catch (error) {

            console.error(error);

            if (
                interaction.replied ||
                interaction.deferred
            ) {

                await interaction.followUp({
                    content:
                        "An error occurred while executing this command.",
                    ephemeral: true
                });

            } else {

                await interaction.reply({
                    content:
                        "An error occurred while executing this command.",
                    ephemeral: true
                });
            }
        }
    }
};