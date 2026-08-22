const Giveaway = require("../models/Giveaway");

async function createGiveaway(data) {
    return await Giveaway.create({
        guildId: data.guildId,
        channelId: data.channelId,
        messageId: data.messageId,
        hostId: data.hostId,
        prize: data.prize,
        winners: data.winners,
        endsAt: data.endsAt
    });
}

async function getGiveaway(messageId) {
    return await Giveaway.findOne({
        messageId
    });
}

async function addParticipant(messageId, userId) {
    return await Giveaway.findOneAndUpdate(
        {
            messageId,
            ended: false,
            participants: {
                $ne: userId
            }
        },
        {
            $push: {
                participants: userId
            }
        },
        {
            new: true
        }
    );
}

async function removeParticipant(messageId, userId) {
    return await Giveaway.findOneAndUpdate(
        {
            messageId,
            ended: false
        },
        {
            $pull: {
                participants: userId
            }
        },
        {
            new: true
        }
    );
}

async function endGiveaway(messageId) {
    return await Giveaway.findOneAndUpdate(
        {
            messageId,
            ended: false
        },
        {
            ended: true
        },
        {
            new: true
        }
    );
}

async function getActiveGiveaways() {
    return await Giveaway.find({
        ended: false
    });
}

module.exports = {
    createGiveaway,
    getGiveaway,
    addParticipant,
    removeParticipant,
    endGiveaway,
    getActiveGiveaways
};