import { createAdminSession, adminSessionCookie } from "../../../../lib/admin-session";
import { toErrorResponse } from "../../../../lib/api-error";

export async function POST(request) {
    try {
        let body;
        try {
            body = await request.json();
        } catch {
            throw Object.assign(new Error("Invalid sign-in request."), { status: 400 });
        }

        const { idToken } = body || {};
        if (typeof idToken !== "string" || !idToken || idToken.length > 8192) {
            throw Object.assign(new Error("Invalid sign-in request."), { status: 400 });
        }

        const session = await createAdminSession(idToken);

        return Response.json(
            { authenticated: true },
            {
                headers: {
                    "Cache-Control": "no-store",
                    "Set-Cookie": adminSessionCookie(session),
                },
            },
        );
    } catch (error) {
        return toErrorResponse(error);
    }
}
