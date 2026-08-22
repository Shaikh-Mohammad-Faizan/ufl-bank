const mongoose = require("mongoose");

const clubSchema = new mongoose.Schema({

    // Discord server
    guildId: {
        type: String,
        required: true,
        index: true
    },

    // Club name
    clubName: {
        type: String,
        required: true
    },

    // Club treasury
    treasury: {
        type: Number,
        default: 0
    },

    // Club owner
    ownerId: {
        type: String,
        required: true
    },

    // Club managers
    managers: {
        type: [String],
        default: []
    }

}, {
    timestamps: true
});


// ==========================================
// ONE CLUB PER USER PER SERVER
// ==========================================
//
// User A → Server 1 → 1 club
// User B → Server 1 → 1 club
// User A → Server 2 → 1 club
//
// Different users can therefore create
// different clubs in the same server.
// ==========================================

clubSchema.index(
    {
        guildId: 1,
        ownerId: 1
    },
    {
        unique: true
    }
);


module.exports =
    mongoose.models.Club ||
    mongoose.model("Club", clubSchema);