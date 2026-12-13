"use client";

import { useSyncExternalStore } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from "./firebase/client";

const CACHE_KEY = "simon-menu-cache";
const listeners = new Set();
let unsubscribeListener = null;
let connectionTimeout = null;
let retryTimer = null;
let retryAttempt = 0;
let listenerGeneration = 0;
let cacheInitialized = false;
let snapshot = { items: [], loading: true, error: "" };
const serverSnapshot = snapshot;
const RETRY_DELAYS = [1000, 2000, 4000, 8000, 16000, 30000];
const NON_RETRYABLE_ERRORS = new Set(["permission-denied", "unauthenticated", "invalid-argument", "failed-precondition"]);

function readCache() {
    if (cacheInitialized || typeof window === "undefined") return snapshot;
    cacheInitialized = true;
    try {
        const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "[]");
        if (Array.isArray(cached) && cached.length) {
            snapshot = { items: cached, loading: false, error: "" };
        }
    } catch (error) {
        console.warn("Could not read the cached menu.", error);
    }
    return snapshot;
}

function writeSnapshot(next, persistItems = false) {
    snapshot = next;
    if (persistItems && typeof window !== "undefined") {
        try {
            localStorage.setItem(CACHE_KEY, JSON.stringify(next.items));
        } catch (error) {
            console.warn("Could not cache the menu locally.", error);
        }
    }
    listeners.forEach((listener) => listener());
}

function clearConnectionTimeout() {
    if (connectionTimeout) {
        window.clearTimeout(connectionTimeout);
        connectionTimeout = null;
    }
}

function stopListener() {
    listenerGeneration += 1;
    clearConnectionTimeout();
    if (retryTimer) {
        window.clearTimeout(retryTimer);
        retryTimer = null;
    }
    if (unsubscribeListener) {
        const unsubscribe = unsubscribeListener;
        unsubscribeListener = null;
        unsubscribe();
    }
}

function scheduleRetry() {
    if (!listeners.size || retryTimer) return;
    const delay = RETRY_DELAYS[Math.min(retryAttempt, RETRY_DELAYS.length - 1)];
    retryAttempt += 1;
    retryTimer = window.setTimeout(() => {
        retryTimer = null;
        startListener();
    }, delay);
}

function handleListenerError(generation, listenerError) {
    if (generation !== listenerGeneration) return;
    listenerGeneration += 1;
    clearConnectionTimeout();
    if (unsubscribeListener) {
        const unsubscribe = unsubscribeListener;
        unsubscribeListener = null;
        unsubscribe();
    }

    writeSnapshot({
        ...snapshot,
        loading: false,
        error: listenerError.message || "Unable to reach the live menu.",
    });

    if (!NON_RETRYABLE_ERRORS.has(listenerError.code)) scheduleRetry();
}

function startListener() {
    if (!listeners.size || unsubscribeListener) return;

    const generation = ++listenerGeneration;
    writeSnapshot({ ...snapshot, loading: snapshot.items.length === 0, error: "" });

    try {
        const menuQuery = query(collection(db, "items"), orderBy("name"));
        unsubscribeListener = onSnapshot(menuQuery, { includeMetadataChanges: true }, (menuSnapshot) => {
            if (generation !== listenerGeneration) return;
            if (!menuSnapshot.metadata.fromCache) {
                clearConnectionTimeout();
                retryAttempt = 0;
            }
            const items = menuSnapshot.docs.map((doc) => {
                const data = doc.data();
                const imageKey = data.imageKey || "";
                return {
                    id: doc.id,
                    ...data,
                    imageUrl: imageKey ? `/api/r2/${imageKey.split("/").map(encodeURIComponent).join("/")}` : data.imageUrl || "",
                };
            });
            writeSnapshot({
                items,
                loading: menuSnapshot.metadata.fromCache && items.length === 0,
                error: "",
            }, true);
        }, (listenerError) => handleListenerError(generation, listenerError));
        connectionTimeout = window.setTimeout(() => {
            handleListenerError(generation, new Error("Menu loading timed out. Check your connection and try again."));
        }, 10000);
    } catch (listenerError) {
        handleListenerError(generation, listenerError);
    }
}

export function retryMenuItems() {
    retryAttempt = 0;
    if (retryTimer) {
        window.clearTimeout(retryTimer);
        retryTimer = null;
    }
    startListener();
}

function subscribe(listener) {
    listeners.add(listener);
    if (listeners.size === 1) startListener();

    return () => {
        listeners.delete(listener);
        if (!listeners.size) stopListener();
    };
}

function getSnapshot() {
    return readCache();
}

function getServerSnapshot() {
    return serverSnapshot;
}

export function useMenuItems() {
    return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
