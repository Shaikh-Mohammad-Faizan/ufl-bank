const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema({

    type: {
        type: String,
        enum: [
            "PAY",
            "SHOP_PURCHASE",

            "ADMIN_ADD_CASH",
            "ADMIN_REMOVE_CASH",

            "ADMIN_ADD_CP",
            "ADMIN_REMOVE_CP",

            "ADMIN_ADD_TT",
            "ADMIN_REMOVE_TT",

            "REDEEM_CP",
            "REDEEM_TT",

            "GIVEAWAY_PRIZE",

            "CLUB_DEPOSIT",
            "CLUB_WITHDRAW"
        ],
        required: true
    },

    guildId: {
        type: String,
        required: true
    },

    fromUserId: {
        type: String,
        default: null
    },

    toUserId: {
        type: String,
        default: null
    },

    amount: {
        type: Number,
        default: 0
    },

    currency: {
        type: String,
        enum: [
            "cash",
            "communityPoints",
            "trainingTokens",
            null
        ],
        default: null
    },

    itemName: {
        type: String,
        default: null
    },

    quantity: {
        type: Number,
        default: 0
    }

}, {
    timestamps: true
});

module.exports =
    mongoose.models.Transaction ||
    mongoose.model("Transaction", transactionSchema);