import { connection } from "next/server";
import { getAdminDb } from "../../../../lib/firebase/admin";
import { serializeOrder } from "../../../../lib/serialize-order";
import { toErrorResponse } from "../../../../lib/api-error";

export async function GET(request, { params }) {
    await connection();
    try {
        const { orderId } = await params;
        const rawId = String(orderId).trim().replace(/^#/, "").trim();
        const db = getAdminDb();
        const directSnapshot = await db.collection("orders").doc(rawId).get();
        let snapshot = directSnapshot;

        if (!directSnapshot.exists && rawId.length <= 12) {
            const prefix = rawId.toLowerCase();
            const collection = await db.collection("orders").limit(200).get();
            const match = collection.docs.find((doc) => doc.id.toLowerCase().startsWith(prefix));
            if (match) snapshot = match;
        }

        if (!snapshot.exists) return Response.json({ error: "Order not found." }, { status: 404 });
        return Response.json(serializeOrder(snapshot.id, snapshot.data()));
    } catch (error) {
        return toErrorResponse(error);
    }
}
