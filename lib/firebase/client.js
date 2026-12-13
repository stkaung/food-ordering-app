"use client";

import { getApp, getApps, initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth } from "firebase/auth";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";

const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "demo-simons-bistro";
const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "demo-api-key",
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || `${projectId}.firebaseapp.com`,
    projectId,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

if (typeof window !== "undefined" && process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS === "true") {
    const flag = "__simonsBistroAuthEmulatorConnected";
    if (!window[flag]) {
        connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
        window[flag] = true;
    }
}

if (typeof window !== "undefined" && process.env.NEXT_PUBLIC_USE_FIRESTORE_EMULATOR === "true") {
    const flag = "__simonsBistroEmulatorsConnected";
    if (!window[flag]) {
        connectFirestoreEmulator(db, "127.0.0.1", 8080);
        window[flag] = true;
    }
}
