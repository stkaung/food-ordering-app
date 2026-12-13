import { HttpError } from "./http-error";

export function parseOrderPayload(body) {
    const name = String(body?.name || "").trim();
    const phone = String(body?.phone || "").replace(/[^0-9]/g, "");
    const note = String(body?.note || "").trim();
    const customerClass = String(body?.customerClass || "").trim();
    const lines = Array.isArray(body?.lines) ? body.lines : [];

    if (name.length < 2) throw new HttpError(400, "Name must be at least 2 characters.");
    if (phone.length < 6) throw new HttpError(400, "Enter a valid phone number.");
    if (note.length > 280) throw new HttpError(400, "Note is limited to 280 characters.");
    if (!customerClass) throw new HttpError(400, "Class is required.");
    if (customerClass.length > 80) throw new HttpError(400, "Class is limited to 80 characters.");
    if (!lines.length) throw new HttpError(400, "Your basket is empty.");

    const merged = new Map();
    for (const line of lines) {
        const id = String(line?.id || "");
        const quantity = Number(line?.quantity);
        if (!id || !Number.isInteger(quantity) || quantity < 1) throw new HttpError(400, "Invalid basket line.");
        merged.set(id, (merged.get(id) || 0) + quantity);
    }

    const cleanLines = [...merged].map(([id, quantity]) => ({ id, quantity }));
    if (cleanLines.some((line) => line.quantity > 20)) throw new HttpError(400, "A line is limited to 20 items.");
    if (cleanLines.reduce((sum, line) => sum + line.quantity, 0) > 50) throw new HttpError(400, "Basket is limited to 50 items.");

    return { name, phone, customerClass, note, lines: cleanLines };
}
