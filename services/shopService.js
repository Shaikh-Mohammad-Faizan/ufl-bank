const ShopItem = require("../models/ShopItem");

async function getAllItems() {
    return await ShopItem.find({
        buyable: true
    }).sort({
        createdAt: 1
    });
}

async function getAllItemsIncludingDisabled() {
    return await ShopItem.find().sort({
        createdAt: 1
    });
}

async function getItemByName(name) {
    return await ShopItem.findOne({
        name: {
            $regex: `^${name}$`,
            $options: "i"
        }
    });
}

async function getItemById(id) {
    return await ShopItem.findById(id);
}

async function createItem({
    name,
    description,
    emoji,
    price,
    currency
}) {
    const existingItem = await getItemByName(name);

    if (existingItem) {
        throw new Error("An item with this name already exists.");
    }

    const item = await ShopItem.create({
        name,
        description,
        emoji,
        price,
        currency,
        buyable: true
    });

    return item;
}

async function updateItem(id, updates) {
    const item = await getItemById(id);

    if (!item) {
        throw new Error("Shop item not found.");
    }

    if (updates.name && updates.name !== item.name) {
        const existingItem = await getItemByName(updates.name);

        if (existingItem) {
            throw new Error("An item with that name already exists.");
        }
    }

    Object.assign(item, updates);

    await item.save();

    return item;
}

async function toggleItem(id) {
    const item = await getItemById(id);

    if (!item) {
        throw new Error("Shop item not found.");
    }

    item.buyable = !item.buyable;

    await item.save();

    return item;
}

async function deleteItem(id) {
    const item = await getItemById(id);

    if (!item) {
        throw new Error("Shop item not found.");
    }

    await ShopItem.findByIdAndDelete(id);

    return item;
}

module.exports = {
    getAllItems,
    getAllItemsIncludingDisabled,
    getItemByName,
    getItemById,
    createItem,
    updateItem,
    toggleItem,
    deleteItem
};