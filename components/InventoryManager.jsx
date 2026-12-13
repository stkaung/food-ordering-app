"use client";

import { useState } from "react";
import { retryMenuItems, useMenuItems } from "../lib/use-menu-items";
import { adminFetch } from "../lib/admin-fetch";
import { formatPrice } from "../lib/format";
import ItemForm from "./ItemForm";
import ItemImage from "./ItemImage";
import { useToast } from "../lib/toast-context";

export default function InventoryManager() {
    const { items, loading, error } = useMenuItems();
    const [editing, setEditing] = useState(null);
    const [formOpen, setFormOpen] = useState(false);
    const [confirmId, setConfirmId] = useState("");
    const [actionError, setActionError] = useState("");
    const { showToast } = useToast();

    async function remove(item) {
        setActionError("");
        try {
            await adminFetch(`/api/admin/items/${item.id}`, { method: "DELETE" });
            setConfirmId("");
            showToast(`${item.name} deleted`);
        } catch (deleteError) { setActionError(deleteError.message); showToast(deleteError.message); }
    }

    return <><div className="flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.24em] text-clay">Fundraiser</p><h1 className="mt-2 font-display text-4xl italic">Inventory</h1></div><button type="button" onClick={() => { setEditing(null); setFormOpen(true); }} className="h-11 rounded-md bg-clay px-4 text-sm font-bold text-cream transition duration-150 hover:-translate-y-0.5 hover:bg-clay-dark hover:shadow-sm active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay">Add dish</button></div>{actionError && <p className="mt-5 rounded-md bg-[#f4dfd6] p-3 text-sm font-bold text-clay-dark">{actionError}</p>}<div className="mt-8 grid gap-3">{loading && <div className="grid gap-3" aria-label="Loading inventory">{[1, 2, 3, 4].map((key) => <div key={key} className="grid min-h-20 grid-cols-[64px_1fr_80px] items-center gap-4 rounded-lg border border-line bg-paper p-3 sm:grid-cols-[72px_1fr_100px_90px_180px]"><div className="h-16 w-16 rounded-md bg-line/70 animate-pulse" /><div><div className="h-5 w-40 rounded bg-line/70 animate-pulse" /><div className="mt-2 h-3 w-24 rounded bg-line/50 animate-pulse" /></div><div className="h-8 w-16 rounded bg-line/60 animate-pulse" /></div>)}</div>}{error && <div className="rounded-md bg-[#f4dfd6] p-3 text-sm text-clay-dark"><p>Unable to reach inventory. Check your connection and try again.</p><button type="button" onClick={retryMenuItems} className="mt-2 rounded-md border border-line bg-paper px-3 py-1.5 font-bold transition hover:border-moss hover:text-moss focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss">Try again</button></div>}{items.map((item) => <article key={item.id} className="grid grid-cols-[64px_1fr_auto] items-center gap-4 rounded-lg border border-line bg-paper p-3 transition duration-150 hover:border-gold/70 hover:bg-cream hover:shadow-sm sm:grid-cols-[72px_1fr_100px_90px_180px]"><ItemImage src={item.imageUrl} name={item.name} className="h-16 w-16 rounded-md object-cover" /><div><h2 className="font-display text-xl italic">{item.name}</h2><p className="mt-1 text-xs text-muted">{item.category} · {item.isAvailable === false ? "Unavailable" : "Available"}</p></div><strong className="hidden text-sm sm:block">{formatPrice(item.price)}</strong><span className="hidden text-sm sm:block">{item.stock} left</span><div className="flex gap-2"><button type="button" onClick={() => { setEditing(item); setFormOpen(true); }} className="h-9 rounded-md border border-line px-3 text-sm font-bold transition duration-150 hover:border-moss hover:bg-cream active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss">Edit</button>{confirmId === item.id ? <div className="flex items-center gap-2 text-xs"><span>Delete this dish?</span><button type="button" onClick={() => remove(item)} className="h-9 rounded-md bg-clay px-3 font-bold text-cream transition duration-150 hover:bg-clay-dark active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay">Delete</button><button type="button" onClick={() => setConfirmId("")} className="h-9 rounded-md border border-line px-3 font-bold transition duration-150 hover:border-moss hover:bg-cream active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss">Keep</button></div> : <button type="button" onClick={() => setConfirmId(item.id)} className="h-9 rounded-md border border-line px-3 text-sm font-bold transition duration-150 hover:border-clay hover:bg-[#f4dfd6] hover:text-clay-dark active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay">Delete</button>}</div></article>)}</div>{formOpen && <ItemForm item={editing} onClose={() => setFormOpen(false)} onSaved={() => setFormOpen(false)} />}</>;
}
