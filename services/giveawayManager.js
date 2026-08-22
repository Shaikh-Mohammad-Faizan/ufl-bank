const {
    EmbedBuilder
} = require("discord.js");

const giveawayService = require("./giveawayService");
const wallet = require("./walletService");
const transactionService = require("./transactionService");


// ==========================================
// AWARD GIVEAWAY PRIZE
// ==========================================

async function awardPrize(giveaway, winners) {

    const prize = giveaway.prize.trim();

    // Training Token prize
    const tokenMatch = prize.match(
        /^(\d+)\s+training\s+tokens?$/i
    );

    if (tokenMatch) {

        const quantity =
            parseInt(tokenMatch[1], 10);

        for (const winnerId of winners) {

            // Add Training Tokens
            await wallet.addTT(
                winnerId,
                quantity
            );

            // Record transaction
            await transactionService.createTransaction({
                type: "GIVEAWAY_PRIZE",
                guildId: giveaway.guildId,
                toUserId: winnerId,
                amount: quantity,
                currency: "trainingTokens",
                itemName: "Training Token",
                quantity: quantity
            });
        }

        return {
            success: true,
            message:
                `🎟️ **${quantity} Training Token${quantity !== 1 ? "s" : ""}** awarded to the winner${winners.length > 1 ? "s" : ""}.`
        };
    }

    // Unsupported prize
    return {
        success: false,
        message:
            "⚠️ Prize was announced, but automatic prize distribution is not supported for this prize type yet."
    };
}


// ==========================================
// END GIVEAWAY
// ==========================================

async function endGiveaway(client, giveaway) {

    try {

        // Get latest giveaway data
        const currentGiveaway =
            await giveawayService.getGiveaway(
                giveaway.messageId
            );

        if (!currentGiveaway) {
            return;
        }

        // Already ended
        if (currentGiveaway.ended) {
            return;
        }


        // ==========================================
        // MARK AS ENDED FIRST
        // ==========================================

        const endedGiveaway =
            await giveawayService.endGiveaway(
                giveaway.messageId
            );

        if (!endedGiveaway) {
            return;
        }

        console.log(
            `🎉 Ending giveaway: ${endedGiveaway.prize}`
        );


        // ==========================================
        // FETCH CHANNEL
        // ==========================================

        let channel;

        try {

            channel =
                await client.channels.fetch(
                    endedGiveaway.channelId
                );

        } catch (error) {

            console.log(
                `⚠️ Giveaway channel no longer exists: ${endedGiveaway.channelId}`
            );

            return;
        }

        if (!channel) {
            return;
        }


        // ==========================================
        // FETCH GIVEAWAY MESSAGE
        // ==========================================

        let message;

        try {

            message =
                await channel.messages.fetch(
                    endedGiveaway.messageId
                );

        } catch (error) {

            if (error.code === 10008) {

                console.log(
                    `⚠️ Giveaway message ${endedGiveaway.messageId} no longer exists.`
                );

                console.log(
                    "✅ Giveaway marked as ended in MongoDB."
                );

                return;
            }

            throw error;
        }


        // ==========================================
        // GET PARTICIPANTS
        // ==========================================

        const participants =
            [...endedGiveaway.participants];


        // ==========================================
        // NO PARTICIPANTS
        // ==========================================

        if (participants.length === 0) {

            const embed =
                EmbedBuilder.from(
                    message.embeds[0]
                )
                    .setColor("Red")
                    .setTitle("🎉 GIVEAWAY ENDED")
                    .setDescription(
                        `## 🎁 ${endedGiveaway.prize}\n\n` +
                        `❌ No one entered the giveaway.`
                    )
                    .setTimestamp();

            await message.edit({
                embeds: [embed],
                components: []
            });

            console.log(
                "❌ Giveaway ended with no participants."
            );

            return;
        }


        // ==========================================
        // SHUFFLE PARTICIPANTS
        // ==========================================

        participants.sort(
            () => Math.random() - 0.5
        );


        // ==========================================
        // SELECT WINNERS
        // ==========================================

        const winnerCount =
            Math.min(
                endedGiveaway.winners,
                participants.length
            );

        const winners =
            participants.slice(
                0,
                winnerCount
            );


        // ==========================================
        // WINNER MENTIONS
        // ==========================================

        const winnerMentions =
            winners
                .map(
                    userId =>
                        `<@${userId}>`
                )
                .join(", ");


        // ==========================================
        // AWARD PRIZE
        // ==========================================

        const prizeResult =
            await awardPrize(
                endedGiveaway,
                winners
            );


        // ==========================================
        // UPDATE GIVEAWAY MESSAGE
        // ==========================================

        const embed =
            EmbedBuilder.from(
                message.embeds[0]
            )
                .setColor("Green")
                .setTitle("🎉 GIVEAWAY ENDED")
                .setDescription(
                    `## 🎁 ${endedGiveaway.prize}\n\n` +
                    `🏆 **Winner${winners.length > 1 ? "s" : ""}:**\n` +
                    `${winnerMentions}`
                )
                .setFields(
                    {
                        name: "👥 Participants",
                        value:
                            participants.length.toString(),
                        inline: true
                    },
                    {
                        name: "🏆 Winners",
                        value:
                            winners.length.toString(),
                        inline: true
                    }
                )
                .setTimestamp();


        await message.edit({
            embeds: [embed],
            components: []
        });


        // ==========================================
        // ANNOUNCE WINNER
        // ==========================================

        await channel.send({
            content:
                `🎉 Congratulations ${winnerMentions}!\n\n` +
                `You won **${endedGiveaway.prize}**! 🏆\n\n` +
                `${prizeResult.message}`
        });


        // ==========================================
        // CONSOLE LOG
        // ==========================================

        console.log(
            `🎉 Giveaway ended: ${endedGiveaway.prize}`
        );

        console.log(
            `🏆 Winner(s): ${winners.join(", ")}`
        );

        console.log(
            `🎁 Prize distribution: ${prizeResult.message}`
        );

    } catch (error) {

        console.error(
            "Giveaway ending error:",
            error
        );
    }
}


// ==========================================
// GIVEAWAY CHECKER
// ==========================================

function startGiveawayManager(client) {

    setInterval(async () => {

        try {

            const giveaways =
                await giveawayService
                    .getActiveGiveaways();

            const now =
                new Date();


            for (const giveaway of giveaways) {

                if (
                    new Date(
                        giveaway.endsAt
                    ) <= now
                ) {

                    await endGiveaway(
                        client,
                        giveaway
                    );
                }
            }

        } catch (error) {

            console.error(
                "Giveaway manager error:",
                error
            );
        }

    }, 10000);
}


// ==========================================
// EXPORT
// ==========================================

module.exports = {
    startGiveawayManager,
    endGiveaway
};