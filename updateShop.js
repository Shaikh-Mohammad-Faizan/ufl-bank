require("dotenv").config();

const connectDB = require("./database/connect");
const ShopItem = require("./models/ShopItem");

async function updateShop() {

    try {

        await connectDB();

        const item = await ShopItem.findOne({
            name: "Training Token"
        });

        if (!item) {
            console.log("❌ Training Token not found.");
            process.exit(1);
        }

        item.rewardType = "trainingTokens";

        await item.save();

        console.log("✅ Training Token reward type updated.");

        process.exit(0);

    } catch (error) {

        console.error("❌ Update failed:", error);

        process.exit(1);
    }
}

updateShop();