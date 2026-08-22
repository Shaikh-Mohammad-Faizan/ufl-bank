const fs = require("fs");
const path = require("path");

module.exports = (client) => {

    client.commands = new Map();

    const folders = fs.readdirSync(path.join(__dirname, "..", "commands"));

    for (const folder of folders) {

        const commandFiles = fs
            .readdirSync(path.join(__dirname, "..", "commands", folder))
            .filter(file => file.endsWith(".js"));

        for (const file of commandFiles) {

            const command = require(path.join(__dirname, "..", "commands", folder, file));

            client.commands.set(command.data.name, command);
        }
    }

};