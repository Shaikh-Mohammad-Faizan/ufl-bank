const Club = require("../models/club");


// ==========================================
// GET CLUB
// ==========================================
// If ownerId is provided:
//     Gets that user's club in the server.
//
// If ownerId is not provided:
//     Gets the first club in the server.
//     This keeps compatibility with older code
//     temporarily while we update club.js.
// ==========================================

async function getClub(guildId, ownerId = null) {

    const query = {
        guildId
    };

    if (ownerId) {
        query.ownerId = ownerId;
    }

    return await Club.findOne(query);
}


// ==========================================
// CREATE CLUB
// ==========================================
// One club per USER per SERVER.
// Different users can create their own clubs.
// ==========================================

async function createClub(
    guildId,
    clubName,
    ownerId
) {

    const existingClub =
        await Club.findOne({
            guildId,
            ownerId
        });

    if (existingClub) {
        throw new Error(
            "You already have a club in this server."
        );
    }

    const club =
        await Club.create({
            guildId,
            clubName,
            ownerId,
            treasury: 0,
            managers: []
        });

    return club;
}


// ==========================================
// ADD MONEY TO TREASURY
// ==========================================

async function addTreasury(
    guildId,
    ownerId,
    amount
) {

    if (amount <= 0) {
        throw new Error(
            "Amount must be greater than 0."
        );
    }

    const club =
        await Club.findOneAndUpdate(
            {
                guildId,
                ownerId
            },
            {
                $inc: {
                    treasury: amount
                }
            },
            {
                new: true
            }
        );

    if (!club) {
        throw new Error(
            "Club not found."
        );
    }

    return club;
}


// ==========================================
// REMOVE MONEY FROM TREASURY
// ==========================================

async function removeTreasury(
    guildId,
    ownerId,
    amount
) {

    if (amount <= 0) {
        throw new Error(
            "Amount must be greater than 0."
        );
    }

    const club =
        await Club.findOne({
            guildId,
            ownerId
        });

    if (!club) {
        throw new Error(
            "Club not found."
        );
    }

    if (club.treasury < amount) {
        throw new Error(
            "Club treasury doesn't have enough cash."
        );
    }

    club.treasury -= amount;

    await club.save();

    return club;
}


// ==========================================
// SET TREASURY
// ==========================================

async function setTreasury(
    guildId,
    ownerId,
    amount
) {

    if (amount < 0) {
        throw new Error(
            "Amount cannot be negative."
        );
    }

    const club =
        await Club.findOneAndUpdate(
            {
                guildId,
                ownerId
            },
            {
                treasury: amount
            },
            {
                new: true
            }
        );

    if (!club) {
        throw new Error(
            "Club not found."
        );
    }

    return club;
}


// ==========================================
// ADD MANAGER
// ==========================================
// ownerId = club owner
// managerId = user being added
// ==========================================

async function addManager(
    guildId,
    ownerId,
    managerId
) {

    const club =
        await Club.findOneAndUpdate(
            {
                guildId,
                ownerId
            },
            {
                $addToSet: {
                    managers: managerId
                }
            },
            {
                new: true
            }
        );

    if (!club) {
        throw new Error(
            "Club not found."
        );
    }

    return club;
}


// ==========================================
// REMOVE MANAGER
// ==========================================

async function removeManager(
    guildId,
    ownerId,
    managerId
) {

    const club =
        await Club.findOneAndUpdate(
            {
                guildId,
                ownerId
            },
            {
                $pull: {
                    managers: managerId
                }
            },
            {
                new: true
            }
        );

    if (!club) {
        throw new Error(
            "Club not found."
        );
    }

    return club;
}


// ==========================================
// CHECK MANAGER
// ==========================================
// Checks whether a user is the owner OR
// manager of their own club.
//
// Returns false if the user has no club.
// ==========================================

async function isManager(
    guildId,
    userId
) {

    const club =
        await Club.findOne({
            guildId,
            ownerId: userId
        });

    if (club) {
        return true;
    }

    // Check if user is a manager of any club
    const managedClub =
        await Club.findOne({
            guildId,
            managers: userId
        });

    return !!managedClub;
}


// ==========================================
// GET USER'S CLUB
// ==========================================

async function getUserClub(
    guildId,
    userId
) {

    return await Club.findOne({
        guildId,
        ownerId: userId
    });
}


// ==========================================
// GET CLUB A USER MANAGES
// ==========================================

async function getManagedClub(
    guildId,
    userId
) {

    return await Club.findOne({
        guildId,
        managers: userId
    });
}


// ==========================================
// GET ALL CLUBS IN SERVER
// ==========================================

async function getServerClubs(
    guildId
) {

    return await Club.find({
        guildId
    }).sort({
        createdAt: 1
    });
}


// ==========================================
// EXPORT
// ==========================================

module.exports = {
    getClub,
    getUserClub,
    getManagedClub,
    getServerClubs,
    createClub,
    addTreasury,
    removeTreasury,
    setTreasury,
    addManager,
    removeManager,
    isManager
};