"use client";

import Link from "next/link";
import { ReceiptText, ShoppingBasket } from "lucide-react";
import { useBasket } from "../lib/basket-context";
import { RESTAURANT_NAME } from "../lib/config";

export default function Header({ onBasketOpen }) {
    const { count } = useBasket();
    return (
        <header className="no-print sticky top-0 z-40 border-b border-line/70 bg-cream/95 backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
                <Link href="/" className="group" aria-label="Return to menu">
                    <div className="font-display text-xl italic text-ink sm:text-2xl">{RESTAURANT_NAME}</div>
                </Link>
                <div className="flex items-center gap-2">
                    <Link href="/receipts" className="grid h-11 w-11 place-items-center rounded-md border border-line bg-paper text-ink transition duration-150 hover:-translate-y-0.5 hover:border-moss hover:bg-cream active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss" aria-label="Find a receipt" title="Find a receipt"><ReceiptText className="h-5 w-5" /></Link>
                    <button type="button" onClick={onBasketOpen} className="flex h-11 items-center gap-2 rounded-md bg-clay px-3.5 text-sm font-bold text-cream shadow-sm transition duration-150 hover:-translate-y-0.5 hover:bg-clay-dark hover:shadow-md active:translate-y-0 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay sm:px-4" aria-label={`Open basket with ${count} items`}>
                        <ShoppingBasket className="h-5 w-5" aria-hidden="true" />
                        <span>Basket</span>
                        <span className="grid h-6 min-w-6 place-items-center rounded-full bg-cream px-1.5 text-xs text-clay-dark">{count}</span>
                    </button>
                </div>
            </div>
        </header>
    );
}
