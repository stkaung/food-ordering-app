"use client";

import { useMemo, useState } from "react";
import { retryMenuItems, useMenuItems } from "../lib/use-menu-items";
import { useBasket } from "../lib/basket-context";
import MenuCard from "./MenuCard";

export default function MenuBoard() {
    const { items, loading, error } = useMenuItems();
    const { items: basketItems, addItem, updateQuantity } = useBasket();
    const [category, setCategory] = useState("All");

    const available = useMemo(() => items.filter((item) => item.isAvailable !== false && Number(item.stock) > 0), [items]);
    const categories = useMemo(() => ["All", ...new Set(available.map((item) => item.category || "Food"))], [available]);
    const shown = category === "All" ? available : available.filter((item) => (item.category || "Food") === category);

    return (
        <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
            <div className="flex items-center justify-between border-b border-line py-4">
                <h1 className="text-lg font-bold text-ink">Today’s menu</h1>
                <p className="hidden text-sm text-muted sm:block">Click Basket to check out and order.</p>
            </div>

            {!loading && !error && (
                <div className="-mx-4 flex gap-2 overflow-x-auto border-b border-line px-4 py-4 sm:mx-0 sm:px-0" aria-label="Category filters">
                    {categories.map((name) => (
                        <button key={name} type="button" onClick={() => setCategory(name)} className={`shrink-0 rounded-md px-4 py-2 text-sm font-bold ring-1 ring-inset ring-line transition duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${category === name ? "bg-ink text-cream hover:bg-moss" : "bg-paper text-ink hover:border-moss hover:bg-cream"}`}>
                            {name}
                        </button>
                    ))}
                </div>
            )}

            {loading && (
                <div className="grid gap-4 pt-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-label="Loading menu">
                    {[1, 2, 3, 4, 5, 6].map((key) => (
                        <div key={key} className="overflow-hidden rounded-lg border border-line bg-paper">
                            <div className="aspect-[4/3] animate-pulse bg-line/60" />
                            <div className="p-5">
                                <div className="h-3 w-20 animate-pulse rounded bg-line/70" />
                                <div className="mt-3 h-7 w-2/3 animate-pulse rounded bg-line/80" />
                                <div className="mt-3 h-3 w-full animate-pulse rounded bg-line/60" />
                                <div className="mt-2 h-3 w-4/5 animate-pulse rounded bg-line/60" />
                                <div className="mt-6 flex items-center justify-between">
                                    <div className="h-5 w-24 animate-pulse rounded bg-line/70" />
                                    <div className="h-10 w-20 animate-pulse rounded bg-line/80" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {error && (
                <div className="mt-6 rounded-lg border border-clay/30 bg-[#f4dfd6] p-5 text-sm text-ink">
                    <p>The live menu could not be reached. Check your connection and try again.</p>
                    <button type="button" onClick={retryMenuItems} className="mt-3 rounded-md border border-line bg-paper px-4 py-2 font-bold transition hover:border-moss hover:text-moss focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss">Try again</button>
                </div>
            )}

            {!loading && !error && shown.length === 0 && <p className="py-16 text-center text-muted">No dishes in this category today.</p>}

            {!loading && !error && shown.length > 0 && (
                <div className="grid gap-4 pt-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {shown.map((item, index) => {
                        const line = basketItems.find((basketItem) => basketItem.id === item.id);
                        return <MenuCard key={item.id} item={item} quantity={line?.quantity || 0} onAdd={addItem} onUpdateQuantity={updateQuantity} index={index} />;
                    })}
                </div>
            )}
        </div>
    );
}
