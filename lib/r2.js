import "server-only";
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

export function isR2Configured() {
    return Boolean(process.env.R2_ACCOUNT_ID && process.env.R2_ACCESS_KEY_ID && process.env.R2_SECRET_ACCESS_KEY && process.env.R2_BUCKET && process.env.R2_PUBLIC_BASE_URL);
}

function getClient() {
    if (!isR2Configured()) throw new Error("R2 credentials are not configured.");
    const account = process.env.R2_ACCOUNT_ID.trim();
    const endpoint = account.startsWith("http://") || account.startsWith("https://")
        ? account.replace(/\/$/, "")
        : `https://${account}.r2.cloudflarestorage.com`;
    return new S3Client({
        region: "auto",
        endpoint,
        credentials: {
            accessKeyId: process.env.R2_ACCESS_KEY_ID,
            secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
        },
    });
}

export async function uploadImage(file, itemId) {
    if (!file || file.size === 0) return { imageUrl: "", imageKey: "" };
    if (file.size > 4 * 1024 * 1024) throw new Error("Image must be smaller than 4 MB.");
    const types = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };
    const extension = types[file.type];
    if (!extension) throw new Error("Use a JPEG, PNG, WebP, or GIF image.");

    const key = `menu/${itemId}.${extension}`;
    await getClient().send(new PutObjectCommand({
        Bucket: process.env.R2_BUCKET,
        Key: key,
        Body: Buffer.from(await file.arrayBuffer()),
        ContentType: file.type,
    }));
    const configuredBase = process.env.R2_PUBLIC_BASE_URL?.trim().replace(/\/$/, "") || "";
    const base = configuredBase && !configuredBase.includes("localhost") ? configuredBase : "/api/r2";
    return { imageUrl: `${base}/${key}`, imageKey: key };
}

export async function getObject(key) {
    const client = getClient();
    const response = await client.send(new GetObjectCommand({
        Bucket: process.env.R2_BUCKET,
        Key: key,
    }));
    const bytes = await response.Body.transformToByteArray();
    return {
        bytes,
        contentType: response.ContentType || "application/octet-stream",
    };
}

export async function deleteImage(key) {
    if (!key) return;
    try {
        await getClient().send(new DeleteObjectCommand({ Bucket: process.env.R2_BUCKET, Key: key }));
    } catch (error) {
        console.error("R2 deletion failed", error);
    }
}
