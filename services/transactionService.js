const Transaction = require("../models/Transaction");


// ==========================================
// CREATE TRANSACTION
// ==========================================

async function createTransaction(data) {

    const transaction = await Transaction.create({

        type: data.type,

        guildId: data.guildId,

        fromUserId:
            data.fromUserId || null,

        toUserId:
            data.toUserId || null,

        amount:
            data.amount || 0,

        currency:
            data.currency || null,

        itemName:
            data.itemName || null,

        quantity:
            data.quantity || 0
    });

    return transaction;
}


// ==========================================
// GET USER TRANSACTIONS
// ==========================================

async function getUserTransactions(
    userId,
    limit = 20,
    guildId = null
) {

    const query = {

        $or: [
            {
                fromUserId: userId
            },
            {
                toUserId: userId
            }
        ]
    };


    // Only show transactions
    // from the current server if guildId is provided

    if (guildId) {

        query.guildId = guildId;

    }


    return await Transaction.find(query)

        .sort({
            createdAt: -1
        })

        .limit(limit);
}


// ==========================================
// GET GUILD TRANSACTIONS
// ==========================================

async function getGuildTransactions(
    guildId,
    limit = 50
) {

    return await Transaction.find({

        guildId

    })

        .sort({
            createdAt: -1
        })

        .limit(limit);
}


// ==========================================
// EXPORTS
// ==========================================

module.exports = {

    createTransaction,

    getUserTransactions,

    getGuildTransactions

};