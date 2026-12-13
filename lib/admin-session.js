import "server-only";
import { getAdminAuth } from "./firebase/admin";

const SESSION_COOKIE = "admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12;

const INVALID_TOKEN_CODES = new Set([
    "auth/argument-error",
    "auth/id-token-expired",
    "auth/invalid-id-token",
    "auth/id-token-revoked",
    "auth/session-cookie-expired",
    "auth/invalid-session-cookie",
    "auth/session-cookie-revoked",
    "auth/user-disabled",
    "auth/user-not-found",
]);

function getAdminEmails() {
    const value = process.env.ADMIN_EMAILS;
    const emails = value?.split(",").map((email) => email.trim().toLowerCase()).filter(Boolean);
    if (!emails?.length) {
        throw Object.assign(new Error("ADMIN_EMAILS must contain at least one authorized email."), { status: 500 });
    }
    return new Set(emails);
}

function unauthorized() {
    return Object.assign(new Error("Sign in required."), { status: 401 });
}

function authorizeAdmin(decodedToken) {
    const email = decodedToken.email?.toLowerCase();
    if (!email || !getAdminEmails().has(email)) {
        throw Object.assign(new Error("This account is not authorized to access admin."), { status: 403 });
    }
}

async function verifyToken(token, verify) {
    if (typeof token !== "string" || !token || token.length > 8192) throw unauthorized();

    let decodedToken;
    try {
        decodedToken = await verify(token);
    } catch (error) {
        if (INVALID_TOKEN_CODES.has(error.code)) throw unauthorized();
        throw error;
    }

    authorizeAdmin(decodedToken);
    return decodedToken;
}

export function verifyAdminIdToken(token) {
    return verifyToken(token, (value) => getAdminAuth().verifyIdToken(value, true));
}

export function verifyAdminSession(token) {
    return verifyToken(token, (value) => getAdminAuth().verifySessionCookie(value, true));
}

export async function createAdminSession(idToken) {
    await verifyAdminIdToken(idToken);
    return getAdminAuth().createSessionCookie(idToken, { expiresIn: SESSION_TTL_SECONDS * 1000 });
}

export function adminSessionCookie(token, maxAge = SESSION_TTL_SECONDS) {
    const attributes = [
        `${SESSION_COOKIE}=${token}`,
        "Path=/",
        "HttpOnly",
        "SameSite=Strict",
        `Max-Age=${maxAge}`,
    ];
    if (process.env.NODE_ENV === "production") attributes.push("Secure");
    return attributes.join("; ");
}

export function getAdminSessionCookie(request) {
    return request.cookies.get(SESSION_COOKIE)?.value || "";
}
