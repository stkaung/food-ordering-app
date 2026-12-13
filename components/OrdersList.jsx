"use client";

import { useEffect, useState } from "react";
import { adminFetch } from "../lib/admin-fetch";
import { formatPrice } from "../lib/format";
import { useToast } from "../lib/toast-context";

export default function OrdersList() {
    const [orders, setOrders] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("in_progress");
    const [updatingId, setUpdatingId] = useState("");
    const [loadAttempt, setLoadAttempt] = useState(0);
    const { showToast } = useToast();

    useEffect(() => {
        let active = true;
        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 8000);
        adminFetch("/api/admin/orders", { signal: controller.signal }).then((data) => {
            if (!active) return;
            window.clearTimeout(timeout);
            setOrders(data.orders);
            setLoading(false);
        }).catch((fetchError) => {
            if (!active) return;
            window.clearTimeout(timeout);
            setError(controller.signal.aborted ? "Orders took too long to load. Check your connection and try again." : fetchError.message);
            setLoading(false);
        });
        return () => { active = false; window.clearTimeout(timeout); controller.abort(); };
    }, [loadAttempt]);

    async function updateStatus(orderId, status) {
        setUpdatingId(orderId);
        setError("");
        try {
            await adminFetch(`/api/admin/orders/${orderId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
            setOrders((current) => current.map((order) => order.id === orderId ? { ...order, status } : order));
            showToast(status === "fulfilled" ? "Order marked fulfilled" : "Order moved to in progress");
        } catch (updateError) {
            setError(updateError.message);
            showToast(updateError.message);
        } finally {
            setUpdatingId("");
        }
    }

    const inProgressCount = orders.filter((order) => order.status !== "fulfilled").length;
    const fulfilledCount = orders.filter((order) => order.status === "fulfilled").length;
    const filteredOrders = orders.filter((order) => filter === "fulfilled" ? order.status === "fulfilled" : order.status !== "fulfilled");

    return <><div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.24em] text-clay">Fundraiser</p><h1 className="mt-2 font-display text-4xl italic">Recent orders</h1></div><div className="flex w-full rounded-lg border border-line bg-paper p-1 sm:w-auto" aria-label="Filter orders"><button type="button" onClick={() => setFilter("in_progress")} className={`flex-1 rounded-md px-4 py-2 text-sm font-bold transition sm:flex-none ${filter === "in_progress" ? "bg-ink text-cream" : "text-ink hover:bg-cream"}`}>In progress <span className="ml-1 opacity-70">{inProgressCount}</span></button><button type="button" onClick={() => setFilter("fulfilled")} className={`flex-1 rounded-md px-4 py-2 text-sm font-bold transition sm:flex-none ${filter === "fulfilled" ? "bg-ink text-cream" : "text-ink hover:bg-cream"}`}>Fulfilled <span className="ml-1 opacity-70">{fulfilledCount}</span></button></div></div>{loading && <div className="mt-7 grid gap-3" aria-label="Loading orders"><p className="sr-only">Loading orders…</p>{[1, 2, 3].map((key) => <article key={key} className="rounded-lg border border-line bg-paper p-5"><div className="flex items-start justify-between gap-4"><div className="space-y-3"><div className="h-3 w-20 animate-pulse rounded bg-line/60" /><div className="h-6 w-40 animate-pulse rounded bg-line/70" /><div className="h-3 w-28 animate-pulse rounded bg-line/50" /></div><div className="h-5 w-24 animate-pulse rounded bg-line/70" /></div><div className="mt-5 border-t border-line pt-4"><div className="h-4 w-48 animate-pulse rounded bg-line/60" /><div className="mt-3 h-4 w-36 animate-pulse rounded bg-line/50" /></div></article>)}</div>}{error && <div role="alert" className="mt-5 rounded-md bg-[#f4dfd6] p-3 text-sm font-bold text-clay-dark"><p>{error}</p><button type="button" onClick={() => { setError(""); setLoading(true); setLoadAttempt((current) => current + 1); }} className="mt-2 rounded-md border border-line bg-paper px-3 py-1.5 font-bold transition hover:border-moss hover:text-moss focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss">Try again</button></div>}{!loading && !error && orders.length === 0 && <p className="mt-7 text-center text-muted">No orders yet.</p>}<div className="mt-7 grid gap-3">{filteredOrders.map((order) => <article key={order.id} className="rounded-lg border border-line bg-paper p-5 transition duration-150 hover:border-gold/70 hover:bg-cream hover:shadow-sm"><div className="flex flex-wrap justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-clay">#{order.id.slice(0, 6).toUpperCase()}</p><h2 className="mt-1 font-display text-2xl italic">{order.customerName}</h2><p className="text-sm text-muted">{order.phone}</p></div><div className="text-right"><p className="text-sm font-bold">Class: {order.customerClass || "Not provided"}</p><strong>{formatPrice(order.total)}</strong></div></div>{String(order.note || "").trim() && <div className="mt-4 rounded-md border border-line bg-cream p-3"><p className="text-xs font-bold uppercase tracking-[0.14em] text-clay">Customer note</p><p className="mt-1 text-sm leading-5 text-ink">{String(order.note).trim()}</p></div>}<div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4"><div className="text-sm">{order.lines.map((line) => <p key={line.id}>{line.quantity} × {line.name}</p>)}</div><button type="button" disabled={updatingId === order.id} onClick={() => updateStatus(order.id, order.status === "fulfilled" ? "in_progress" : "fulfilled")} className={`h-10 rounded-md px-4 text-sm font-bold transition active:scale-[0.98] disabled:cursor-wait disabled:opacity-50 ${order.status === "fulfilled" ? "border border-line bg-cream text-ink hover:border-moss" : "bg-moss text-cream hover:bg-ink"}`}>{updatingId === order.id ? "Updating…" : order.status === "fulfilled" ? "Move to In progress" : "Mark Fulfilled"}</button></div></article>)}</div></>;
}
