import { connection } from "next/server";
import { getAdminSessionCookie, verifyAdminSession } from "../../../../lib/admin-session";
import { toErrorResponse } from "../../../../lib/api-error";

export async function GET(request) {
    await connection();
    try {
        await verifyAdminSession(getAdminSessionCookie(request));
        return Response.json({ authenticated: true }, { headers: { "Cache-Control": "no-store" } });
    } catch (error) {
        if (error.status === 401 || error.status === 403) {
            return Response.json({ authenticated: false }, { status: 401, headers: { "Cache-Control": "no-store" } });
        }
        return toErrorResponse(error);
    }
}
