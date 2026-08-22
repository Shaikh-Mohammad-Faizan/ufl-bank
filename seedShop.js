require("dotenv").config();

const connectDB = require("./database/connect");
const ShopItem = require("./models/ShopItem");

async function seedShop() {
    try {
        await connectDB();

        const existingItem = await ShopItem.findOne({
            name: "Training Token"
        });

        if (existingItem) {
            console.log("⚠️ Training Token already exists.");
            process.exit(0);
        }

        await ShopItem.create({
            name: "Training Token",
            description: "Used to train players.",
            emoji: "🎟️",
            price: 5000000,
            currency: "cash",
            buyable: true
        });

        console.log("✅ Training Token added to the shop.");
        process.exit(0);

    } catch (error) {
        console.error("❌ Failed to seed shop:", error);
        process.exit(1);
    }
}

seedShop();