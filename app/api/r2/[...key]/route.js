import { connection } from "next/server";
import { getObject } from "../../../../lib/r2";

export async function GET(request, { params }) {
    await connection();
    try {
        const { key } = await params;
        const objectKey = Array.isArray(key) ? key.map(decodeURIComponent).join("/") : decodeURIComponent(key);
        const object = await getObject(objectKey);
        return new Response(object.bytes, {
            status: 200,
            headers: {
                "Content-Type": object.contentType,
                "Cache-Control": "public, max-age=86400",
            },
        });
    } catch (error) {
        console.error("R2 image fetch failed:", error);
        return Response.json({ error: "Image unavailable." }, { status: 404 });
    }
}
