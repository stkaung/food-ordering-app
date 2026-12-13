import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "./firebase/admin";
import { HttpError } from "./http-error";

export async function placeOrder(payload) {
    const db = getAdminDb();
    const orderRef = db.collection("orders").doc();

    await db.runTransaction(async (transaction) => {
        const shortages = [];
        const reads = await Promise.all(payload.lines.map((line) => transaction.get(db.collection("items").doc(line.id))));

        for (let index = 0; index < payload.lines.length; index++) {
            const line = payload.lines[index];
            const snapshot = reads[index];
            if (!snapshot.exists) {
                shortages.push({ id: line.id, name: line.id, requested: line.quantity, available: 0, reason: "missing" });
            } else {
                const item = snapshot.data();
                const available = Number(item.stock);
                if (item.isAvailable === false) {
                    shortages.push({ id: line.id, name: item.name, requested: line.quantity, available, reason: "unavailable" });
                } else if (line.quantity > available) {
                    shortages.push({ id: line.id, name: item.name, requested: line.quantity, available, reason: "low_stock" });
                }
            }
        }

        if (shortages.length) throw new HttpError(409, "Some dishes are no longer available in that quantity.", { shortages });

        let total = 0;
        const lines = payload.lines.map((line, index) => {
            const item = reads[index].data();
            const price = Number(item.price);
            total += price * line.quantity;
            transaction.update(reads[index].ref, { stock: FieldValue.increment(-line.quantity), updatedAt: FieldValue.serverTimestamp() });
            return { id: line.id, name: item.name, price, quantity: line.quantity };
        });

        transaction.set(orderRef, {
            customerName: payload.name,
            phone: payload.phone,
            note: payload.note,
            customerClass: payload.customerClass,
            lines,
            total,
            createdAt: FieldValue.serverTimestamp(),
        });
    });

    return orderRef.id;
}
