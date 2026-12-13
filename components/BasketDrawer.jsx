"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useBasket } from "../lib/basket-context";
import { useMenuItems } from "../lib/use-menu-items";
import { Plus, Minus, Trash2 } from "lucide-react";
import { useToast } from "../lib/toast-context";
import { formatPrice } from "../lib/format";

export default function BasketDrawer({ open, onClose }) {
    const { items, updateQuantity, total } = useBasket();
    const { items: menuItems } = useMenuItems();
    const { showToast } = useToast();
    const [closing, setClosing] = useState(false);
    const timerRef = useRef(null);

    const closeDrawer = useCallback(() => {
        if (timerRef.current) return;
        setClosing(true);
        timerRef.current = window.setTimeout(() => {
            timerRef.current = null;
            onClose();
        }, 180);
    }, [onClose]);

    useEffect(() => () => {
        if (timerRef.current) {
            window.clearTimeout(timerRef.current);
            timerRef.current = null;
        }
    }, []);

    useEffect(() => {
        if (!open) return;
        const close = (event) => event.key === "Escape" && closeDrawer();
        window.addEventListener("keydown", close);
        return () => window.removeEventListener("keydown", close);
    }, [open, closeDrawer]);

    if (!open) return null;
    const hasProblem = items.some((line) => {
        const live = menuItems.find((item) => item.id === line.id);
        return !live || live.isAvailable === false || line.quantity > Number(live.stock);
    });

    return (
        <div className="no-print fixed inset-0 z-50">
            <button type="button" className={`absolute inset-0 bg-ink/35 ${closing ? "modal-backdrop-exit" : "modal-backdrop-enter"}`} onClick={closeDrawer} aria-label="Close basket" />
            <aside className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-cream shadow-xl ${closing ? "modal-sheet-exit" : "modal-sheet-enter"}`} role="dialog" aria-modal="true" aria-label="Basket">
                <div className="flex h-20 items-center justify-between border-b border-line px-5">
                    <h2 className="font-display text-3xl italic text-ink">Your basket</h2>
                    <button type="button" onClick={closeDrawer} className="h-10 w-10 rounded-full border border-line text-xl transition duration-150 hover:border-clay hover:bg-[#f4dfd6] hover:text-clay-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay" aria-label="Close basket">×</button>
                </div>
                <div className="flex-1 overflow-y-auto p-5">
                    {items.length === 0 ? (
                        <div className="grid h-full place-items-center text-center"><div><p className="font-display text-2xl italic text-ink">The basket is empty.</p><Link href="/" onClick={closeDrawer} className="mt-4 inline-block rounded-md bg-ink px-5 py-3 text-sm font-bold text-cream">Browse the menu</Link></div></div>
                    ) : items.map((line) => {
                        const live = menuItems.find((item) => item.id === line.id);
                        const problem = !live || live.isAvailable === false || line.quantity > Number(live.stock);
                        return (
                            <div key={line.id} className="mb-3 border-b border-line py-4">
                                <div className="flex items-start justify-between gap-4"><div><h3 className="font-display text-xl italic text-ink">{line.name}</h3><p className="mt-1 text-sm text-muted">{formatPrice(line.price)}</p></div><strong>{formatPrice(line.price * line.quantity)}</strong></div>
                                {problem && <p className="mt-3 text-sm font-bold text-clay-dark">Only {live?.stock ?? 0} available. Lower this quantity to continue.</p>}
                                <div className="mt-3 flex items-center gap-3">
                                    <button type="button" onClick={() => {
                                        updateQuantity(line.id, line.quantity - 1);
                                        if (line.quantity === 1) showToast(`${line.name} removed from basket`);
                                    }} className="grid h-9 w-9 place-items-center rounded-md border border-line bg-paper transition duration-150 hover:border-clay hover:bg-[#f4dfd6] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay" aria-label={line.quantity === 1 ? `Remove ${line.name} from basket` : `Decrease ${line.name}`}>
                                        {line.quantity === 1 ? <Trash2 className="h-4 w-4 text-clay-dark" /> : <Minus className="h-4 w-4" />}
                                    </button>
                                    <span className="w-6 text-center font-bold">{line.quantity}</span>
                                    <button type="button" disabled={!live || live.isAvailable === false || line.quantity >= Number(live.stock)} onClick={() => updateQuantity(line.id, line.quantity + 1)} className="grid h-9 w-9 place-items-center rounded-md border border-line bg-paper transition duration-150 hover:border-moss hover:bg-cream active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss" aria-label={`Increase ${line.name}`}><Plus className="h-4 w-4" /></button>
                                </div>
                            </div>
                        );
                    })}
                </div>
                <div className="border-t border-line p-5">
                    <div className="mb-4 flex justify-between text-lg font-bold"><span>Total</span><span>{formatPrice(total)}</span></div>
                    <Link href="/checkout" onClick={closeDrawer} aria-disabled={items.length === 0 || hasProblem} className={`block rounded-md px-5 py-3 text-center text-sm font-bold transition duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay ${items.length === 0 || hasProblem ? "pointer-events-none bg-line text-muted" : "bg-clay text-cream hover:-translate-y-0.5 hover:bg-clay-dark hover:shadow-sm active:translate-y-0"}`}>Continue to checkout</Link>
                </div>
            </aside>
        </div>
    );
}
