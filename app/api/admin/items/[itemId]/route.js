import { requireAdmin } from "../../../../../lib/require-admin";
import { getAdminDb } from "../../../../../lib/firebase/admin";
import { parseItemForm } from "../../../../../lib/parse-item-form";
import { uploadImage, deleteImage } from "../../../../../lib/r2";
import { toErrorResponse } from "../../../../../lib/api-error";
import { FieldValue } from "firebase-admin/firestore";

export async function PUT(request, { params }) {
    try {
        await requireAdmin(request);
        const { itemId } = await params;
        const form = await request.formData();
        const item = parseItemForm(form);
        const ref = getAdminDb().collection("items").doc(itemId);
        const snapshot = await ref.get();
        if (!snapshot.exists) throw Object.assign(new Error("Dish not found."), { status: 404 });

        let imageUrl = snapshot.data().imageUrl || "";
        let imageKey = snapshot.data().imageKey || "";
        if (item.file) {
            if (!process.env.R2_ACCOUNT_ID) throw Object.assign(new Error("R2 credentials are not configured."), { status: 400 });
            const uploaded = await uploadImage(item.file, itemId);
            await deleteImage(imageKey);
            imageUrl = uploaded.imageUrl;
            imageKey = uploaded.imageKey;
        }

        await ref.update({ name: item.name, category: item.category, description: item.description, price: item.price, stock: item.stock, isAvailable: item.isAvailable, imageUrl, imageKey, updatedAt: FieldValue.serverTimestamp() });
        return Response.json({ id: itemId });
    } catch (error) { return toErrorResponse(error); }
}

export async function DELETE(request, { params }) {
    try {
        await requireAdmin(request);
        const { itemId } = await params;
        const ref = getAdminDb().collection("items").doc(itemId);
        const snapshot = await ref.get();
        if (!snapshot.exists) throw Object.assign(new Error("Dish not found."), { status: 404 });
        const data = snapshot.data();
        await ref.delete();
        await deleteImage(data.imageKey);
        return Response.json({ id: itemId });
    } catch (error) { return toErrorResponse(error); }
}
