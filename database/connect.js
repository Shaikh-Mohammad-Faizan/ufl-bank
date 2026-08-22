const mongoose = require("mongoose");

module.exports = async () => {
    try {
        console.log("URI:", process.env.MONGO_URI);

        await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 5000,
        });

        console.log("✅ Connected!");
    } catch (err) {
        console.log(err);
    }
};