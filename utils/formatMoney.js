function formatMoney(amount) {
    return `€${Number(amount || 0).toLocaleString("en-US")}`;
}

function formatNumber(amount) {
    return Number(amount || 0).toLocaleString("en-US");
}

module.exports = {
    formatMoney,
    formatNumber
};