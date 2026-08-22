const ServerSettings = require("../models/serverSettings");

async function getSettings(guildId) {

    let settings = await ServerSettings.findOne({
        guildId
    });

    if (!settings) {

        settings = await ServerSettings.create({
            guildId
        });

    }

    return settings;
}

async function updateSettings(guildId, updates) {

    const settings = await getSettings(guildId);

    Object.assign(settings, updates);

    await settings.save();

    return settings;
}

module.exports = {
    getSettings,
    updateSettings
};