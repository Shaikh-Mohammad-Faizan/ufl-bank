const {
    SlashCommandBuilder,
    EmbedBuilder
} = require("discord.js");

const wallet = require("../../services/walletService");
const economy = require("../../config/economy");
const { formatMoney } = require("../../utils/formatMoney");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("redeemcp")
        .setDescription("Convert Community Points into Cash.")
        .addIntegerOption(option =>
            option
                .setName("amount")
                .setDescription("Community Points to redeem")
                .setRequired(true)
                .setMinValue(1)
        ),

    async execute(interaction) {

        const cp = interaction.options.getInteger("amount");

        const user = await wallet.getUser(interaction.user.id);

        if (user.communityPoints < cp) {
            return interaction.reply({
                content: `❌ You only have **${user.communityPoints}** Community Points.`,
            });
        }

        const cash = cp * economy.COMMUNITY_POINT_VALUE;

        await wallet.removeCP(interaction.user.id, cp);
        await wallet.addCash(interaction.user.id, cash);

        const updatedUser = await wallet.getUser(interaction.user.id);

        const embed = new EmbedBuilder()
            .setColor("Green")
            .setTitle("💰 Community Points Redeemed")
            .addFields(
                {
                    name: "🌐 Community Points Used",
                    value: cp.toLocaleString(),
                    inline: true
                },
                {
                    name: "💵 Cash Received",
                    value: formatMoney(cash),
                    inline: true
                },
                {
                    name: "💰 New Balance",
                    value: formatMoney(updatedUser.cash),
                    inline: false
                }
            );

        await interaction.reply({
            embeds: [embed]
        });

    }
};