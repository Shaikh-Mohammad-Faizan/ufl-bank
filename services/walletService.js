const User = require("../models/User");


// ==========================================
// GET USER
// ==========================================

async function getUser(userId) {

    let user =
        await User.findOne({
            userId
        });

    if (!user) {

        user =
            await User.create({
                userId
            });
    }

    return user;
}


// ==========================================
// CASH
// ==========================================

async function addCash(
    userId,
    amount
) {

    const user =
        await getUser(userId);

    user.cash += amount;

    await user.save();

    return user;
}


async function removeCash(
    userId,
    amount
) {

    const user =
        await getUser(userId);

    if (user.cash < amount) {

        throw new Error(
            "User doesn't have enough cash."
        );
    }

    user.cash -= amount;

    await user.save();

    return user;
}


async function setCash(
    userId,
    amount
) {

    const user =
        await getUser(userId);

    user.cash = amount;

    await user.save();

    return user;
}


// ==========================================
// COMMUNITY POINTS
// ==========================================

async function addCP(
    userId,
    amount
) {

    const user =
        await getUser(userId);

    user.communityPoints += amount;

    await user.save();

    return user;
}


async function removeCP(
    userId,
    amount
) {

    const user =
        await getUser(userId);

    if (
        user.communityPoints < amount
    ) {

        throw new Error(
            "User doesn't have enough Community Points."
        );
    }

    user.communityPoints -= amount;

    await user.save();

    return user;
}


async function setCP(
    userId,
    amount
) {

    const user =
        await getUser(userId);

    user.communityPoints = amount;

    await user.save();

    return user;
}


// ==========================================
// TRAINING TOKENS
// ==========================================

async function addTT(
    userId,
    amount
) {

    const user =
        await getUser(userId);

    user.trainingTokens += amount;

    await user.save();

    return user;
}


async function removeTT(
    userId,
    amount
) {

    const user =
        await getUser(userId);

    if (
        user.trainingTokens < amount
    ) {

        throw new Error(
            "User doesn't have enough Training Tokens."
        );
    }

    user.trainingTokens -= amount;

    await user.save();

    return user;
}


async function setTT(
    userId,
    amount
) {

    const user =
        await getUser(userId);

    user.trainingTokens = amount;

    await user.save();

    return user;
}


// ==========================================
// TRANSFER CASH
// ==========================================

async function transferCash(
    senderId,
    receiverId,
    amount
) {

    if (
        senderId === receiverId
    ) {

        throw new Error(
            "You can't send money to yourself."
        );
    }

    const sender =
        await getUser(senderId);

    const receiver =
        await getUser(receiverId);

    if (
        sender.cash < amount
    ) {

        throw new Error(
            "You don't have enough cash."
        );
    }

    sender.cash -= amount;

    receiver.cash += amount;

    await sender.save();

    await receiver.save();

    return {
        sender,
        receiver
    };
}


// ==========================================
// TRANSFER TRAINING TOKENS
// ==========================================

async function transferTT(
    senderId,
    receiverId,
    amount
) {

    if (
        senderId === receiverId
    ) {

        throw new Error(
            "You can't send Training Tokens to yourself."
        );
    }

    const sender =
        await getUser(senderId);

    const receiver =
        await getUser(receiverId);


    if (
        sender.trainingTokens < amount
    ) {

        throw new Error(
            "You don't have enough Training Tokens."
        );
    }


    sender.trainingTokens -= amount;

    receiver.trainingTokens += amount;


    await sender.save();

    await receiver.save();


    return {
        sender,
        receiver
    };
}


// ==========================================
// EXPORTS
// ==========================================

module.exports = {

    getUser,

    // Cash
    addCash,
    removeCash,
    setCash,

    // Community Points
    addCP,
    removeCP,
    setCP,

    // Training Tokens
    addTT,
    removeTT,
    setTT,

    // Transfers
    transferCash,
    transferTT
};