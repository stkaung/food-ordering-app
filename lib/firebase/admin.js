import "server-only";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

let app;

export function getAdminApp() {
    if (getApps().length) return getApps()[0];
    const projectId = process.env.FIREBASE_PROJECT_ID || "demo-simons-bistro";
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

    app = clientEmail && privateKey
        ? initializeApp({ credential: cert({ projectId, clientEmail, privateKey }), projectId })
        : initializeApp({ projectId });
    return app;
}

export function getAdminDb() {
    return getFirestore(getAdminApp());
}

export function getAdminAuth() {
    if (process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS === "true") {
        process.env.FIREBASE_AUTH_EMULATOR_HOST ||= "127.0.0.1:9099";
    }
    return getAuth(getAdminApp());
}
