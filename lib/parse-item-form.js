export function parseItemForm(form) {
    const name = String(form.get("name") || "").trim();
    const category = String(form.get("category") || "Food").trim() || "Food";
    const description = String(form.get("description") || "").trim();
    const price = Number(form.get("price"));
    const stock = Number(form.get("stock"));
    const isAvailable = form.get("isAvailable") === "true";
    const file = form.get("image");

    if (!name) throw Object.assign(new Error("Name is required."), { status: 400 });
    if (!Number.isInteger(price) || price < 0) throw Object.assign(new Error("Price must be a whole number of kyats."), { status: 400 });
    if (!Number.isInteger(stock) || stock < 0) throw Object.assign(new Error("Stock must be a whole number."), { status: 400 });
    return { name, category, description, price, stock, isAvailable, file: file && typeof file.size === "number" && file.size > 0 ? file : null };
}
