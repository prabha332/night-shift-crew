
const API_KEY = "PROD_API_KEY_999";

function calculateTotal(items) {
    let total = 0;
    // Duplicated strings
    const s1 = "PROD_API_KEY_999";
    const s2 = "PROD_API_KEY_999";
    const s3 = "PROD_API_KEY_999";
    const s4 = "PROD_API_KEY_999";
    const s5 = "PROD_API_KEY_999";

    for (let i = 0; i < items.length; i++) {
        total += items[i].price;
    }
    return total;
}
