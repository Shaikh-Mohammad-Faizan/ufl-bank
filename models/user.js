const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true,
        unique: true,
        index: true
    },

    cash: {
        type: Number,
        default: 0,
        index: true
    },

    communityPoints: {
        type: Number,
        default: 0
    },

    trainingTokens: {
        type: Number,
        default: 0
    }

}, {
    timestamps: true
});

module.exports = mongoose.model("User", userSchema);