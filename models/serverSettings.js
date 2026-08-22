const mongoose = require("mongoose");

const serverSettingsSchema = new mongoose.Schema({
    guildId: {
        type: String,
        required: true,
        unique: true
    },

    economyEnabled: {
        type: Boolean,
        default: true
    },

    shopEnabled: {
        type: Boolean,
        default: true
    },

    purchasesEnabled: {
        type: Boolean,
        default: true
    },

    cashEnabled: {
        type: Boolean,
        default: true
    },

    communityPointsEnabled: {
        type: Boolean,
        default: true
    },

    trainingTokensEnabled: {
        type: Boolean,
        default: true
    }

}, {
    timestamps: true
});

module.exports = mongoose.model(
    "ServerSettings",
    serverSettingsSchema
);