import { connection } from "next/server";
import { requireAdmin } from "../../../../lib/require-admin";
import { getAdminDb } from "../../../../lib/firebase/admin";
import { serializeOrder } from "../../../../lib/serialize-order";
import { toErrorResponse } from "../../../../lib/api-error";

export async function GET(request) {
    await connection();
    try {
        await requireAdmin(request);
        const snapshot = await getAdminDb().collection("orders").orderBy("createdAt", "desc").limit(50).get();
        const orders = snapshot.docs.map((doc) => serializeOrder(doc.id, doc.data()));
        return Response.json({ orders });
    } catch (error) { return toErrorResponse(error); }
}
