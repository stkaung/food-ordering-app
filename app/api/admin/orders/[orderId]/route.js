import { requireAdmin } from "../../../../../lib/require-admin";
import { getAdminDb } from "../../../../../lib/firebase/admin";
import { toErrorResponse } from "../../../../../lib/api-error";
import { FieldValue } from "firebase-admin/firestore";

export async function PATCH(request, { params }) {
    try {
        await requireAdmin(request);
        const { orderId } = await params;
        const body = await request.json();
        if (!["in_progress", "fulfilled"].includes(body.status)) {
            throw Object.assign(new Error("Invalid order status."), { status: 400 });
        }

        await getAdminDb().collection("orders").doc(orderId).update({
            status: body.status,
            statusUpdatedAt: FieldValue.serverTimestamp(),
        });
        return Response.json({ id: orderId, status: body.status });
    } catch (error) {
        return toErrorResponse(error);
    }
}
