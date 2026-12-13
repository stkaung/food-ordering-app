import { randomUUID } from "crypto";
import { requireAdmin } from "../../../../lib/require-admin";
import { getAdminDb } from "../../../../lib/firebase/admin";
import { parseItemForm } from "../../../../lib/parse-item-form";
import { uploadImage } from "../../../../lib/r2";
import { toErrorResponse } from "../../../../lib/api-error";
import { FieldValue } from "firebase-admin/firestore";

export async function POST(request) {
    try {
        await requireAdmin(request);
        const form = await request.formData();
        const item = parseItemForm(form);
        const db = getAdminDb();
        const ref = db.collection("items").doc(randomUUID());
        let image = { imageUrl: "", imageKey: "" };

        if (item.file) {
            if (!process.env.R2_ACCOUNT_ID) throw Object.assign(new Error("R2 credentials are not configured."), { status: 400 });
            image = await uploadImage(item.file, ref.id);
        }

        try {
            await ref.set({ name: item.name, category: item.category, description: item.description, price: item.price, stock: item.stock, isAvailable: item.isAvailable, imageUrl: image.imageUrl, imageKey: image.imageKey, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
        } catch (error) {
            if (image.imageKey) {
                const { deleteImage } = await import("../../../../lib/r2");
                await deleteImage(image.imageKey);
            }
            throw error;
        }
        return Response.json({ id: ref.id }, { status: 201 });
    } catch (error) { return toErrorResponse(error); }
}
