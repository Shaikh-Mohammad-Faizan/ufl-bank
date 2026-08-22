require("dotenv").config();

const { Client, GatewayIntentBits } = require("discord.js");

const connectDB = require("./database/connect");

const client = new Client({
    intents: [GatewayIntentBits.Guilds]
});

connectDB();

require("./handlers/eventHandler")(client);
require("./handlers/commandHandler")(client);

const giveawayManager =
    require("./services/giveawayManager");

giveawayManager.startGiveawayManager(client);

client.login(process.env.TOKEN);