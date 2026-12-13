export function formatPrice(price) {
    return new Intl.NumberFormat("en-US", {
        maximumFractionDigits: 0,
    }).format(Number(price || 0)) + " MMK";
}
