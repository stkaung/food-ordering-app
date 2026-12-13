import { adminSessionCookie } from "../../../../lib/admin-session";

export async function POST() {
    return Response.json(
        { authenticated: false },
        {
            headers: {
                "Cache-Control": "no-store",
                "Set-Cookie": adminSessionCookie("", 0),
            },
        },
    );
}
