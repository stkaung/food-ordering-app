import "server-only";
import { getAdminSessionCookie, verifyAdminSession } from "./admin-session";

export async function requireAdmin(request) {
    await verifyAdminSession(getAdminSessionCookie(request));
}
