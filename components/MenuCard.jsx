"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import { formatPrice } from "../lib/format";
import ItemImage from "./ItemImage";
import { useToast } from "../lib/toast-context";

export default function MenuCard({ item, quantity = 0, onAdd, onUpdateQuantity, index = 0 }) {
    const soldOut = !item.isAvailable || Number(item.stock) <= 0;
    const atLimit = quantity >= Number(item.stock);
    const { showToast } = useToast();

    return (
        <article className="menu-card-enter group flex min-h-[350px] flex-col overflow-hidden rounded-lg border border-line/80 bg-paper shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-gold/70 hover:shadow-md" style={{ animationDelay: `${Math.min(index * 55, 275)}ms` }}>
            <div className="relative aspect-[4/3] overflow-hidden bg-[#d7ceb6]">
                <ItemImage src={item.imageUrl} name={item.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.025]" />
                <span className="absolute left-3 top-3 rounded-full bg-cream px-3 py-1 text-xs font-bold text-ink ring-1 ring-line">
                    {soldOut ? "Sold out" : `${item.stock} left`}
                </span>
            </div>
            <div className="flex flex-1 flex-col p-5">
                <div className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-moss">{item.category}</div>
                <h2 className="font-display text-xl italic leading-tight text-ink">{item.name}</h2>
                {item.description && <p className="mt-2 line-clamp-2 text-sm leading-5 text-muted">{item.description}</p>}
                <div className="mt-auto flex items-end justify-between pt-5">
                    <strong className="text-sm text-ink">{formatPrice(item.price)}</strong>
                    {quantity === 0 ? (
                        <button type="button" disabled={soldOut} onClick={() => { onAdd(item); showToast(`${item.name} added to basket`); }} className="h-9 rounded-md bg-ink px-3.5 text-sm font-bold text-cream transition duration-150 hover:-translate-y-0.5 hover:bg-moss hover:shadow-sm active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
                            {soldOut ? "Unavailable" : "Add"}
                        </button>
                    ) : (
                        <div className="flex h-9 items-center rounded-md border border-line bg-cream shadow-sm" aria-label={`Quantity for ${item.name}`}>
                            <button type="button" onClick={() => {
                                onUpdateQuantity(item.id, quantity - 1);
                                if (quantity === 1) showToast(`${item.name} removed from basket`);
                            }} className="grid h-9 w-9 place-items-center rounded-l-md transition hover:bg-[#f4dfd6] active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-clay" aria-label={quantity === 1 ? `Remove ${item.name} from basket` : `Decrease ${item.name}`}>
                                {quantity === 1 ? <Trash2 className="h-4 w-4 text-clay-dark" /> : <Minus className="h-4 w-4" />}
                            </button>
                            <span className="min-w-8 text-center text-sm font-bold tabular-nums">{quantity}</span>
                            <button type="button" disabled={atLimit} onClick={() => { onUpdateQuantity(item.id, quantity + 1); showToast(`${item.name} quantity updated`); }} className="grid h-9 w-9 place-items-center rounded-r-md transition hover:bg-moss hover:text-cream active:scale-90 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-moss" aria-label={`Add one ${item.name}`}><Plus className="h-4 w-4" /></button>
                        </div>
                    )}
                </div>
            </div>
        </article>
    );
}
