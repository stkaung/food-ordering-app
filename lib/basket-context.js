"use client";

import { createContext, useContext, useMemo, useSyncExternalStore } from "react";

const BasketContext = createContext(null);
const STORAGE_KEY = "simon-basket";
const listeners = new Set();

function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

function getBasketSnapshot() {
    return localStorage.getItem(STORAGE_KEY) || "[]";
}

function getServerBasketSnapshot() {
    return "[]";
}

function saveBasket(items) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    listeners.forEach((listener) => listener());
}

export function BasketProvider({ children }) {
    const serializedItems = useSyncExternalStore(subscribe, getBasketSnapshot, getServerBasketSnapshot);
    const items = useMemo(() => {
        try {
            return JSON.parse(serializedItems);
        } catch {
            return [];
        }
    }, [serializedItems]);

    const value = useMemo(() => {
        const addItem = (item) => {
            const existing = items.find((line) => line.id === item.id);
            const next = existing
                ? items.map((line) => line.id === item.id ? { ...line, quantity: Math.min(20, line.quantity + 1) } : line)
                : [...items, { id: item.id, name: item.name, price: item.price, quantity: 1 }];
            saveBasket(next);
        };
        const updateQuantity = (id, quantity) => {
            const next = quantity <= 0
                ? items.filter((line) => line.id !== id)
                : items.map((line) => line.id === id ? { ...line, quantity: Math.min(20, quantity) } : line);
            saveBasket(next);
        };
        const clear = () => saveBasket([]);
        const count = items.reduce((sum, line) => sum + line.quantity, 0);
        const total = items.reduce((sum, line) => sum + line.price * line.quantity, 0);
        return { items, addItem, updateQuantity, clear, count, total };
    }, [items]);

    return <BasketContext.Provider value={value}>{children}</BasketContext.Provider>;
}

export function useBasket() {
    const context = useContext(BasketContext);
    if (!context) throw new Error("useBasket must be used inside BasketProvider");
    return context;
}
