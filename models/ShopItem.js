const mongoose = require("mongoose");

const shopItemSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },

    description: {
        type: String,
        default: "No description available."
    },

    emoji: {
        type: String,
        default: "🛒"
    },

    price: {
        type: Number,
        required: true,
        min: 0
    },

    currency: {
        type: String,
        enum: ["cash", "communityPoints"],
        default: "cash"
    },

    rewardType: {
        type: String,
        enum: ["trainingTokens"],
        default: "trainingTokens"
    },

    buyable: {
        type: Boolean,
        default: true
    }

}, {
    timestamps: true
});

module.exports = mongoose.model("ShopItem", shopItemSchema);