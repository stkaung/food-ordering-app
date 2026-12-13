"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useBasket } from "../lib/basket-context";
import { useMenuItems } from "../lib/use-menu-items";
import { formatPrice } from "../lib/format";
import PaymentMethods from "./PaymentMethods";

export default function CheckoutForm() {
    const router = useRouter();
    const { items, total, clear } = useBasket();
    const { items: menuItems } = useMenuItems();
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [customerClass, setCustomerClass] = useState("");
    const [note, setNote] = useState("");
    const [phase, setPhase] = useState("idle");
    const [error, setError] = useState("");

    const problems = useMemo(() => items.filter((line) => {
        const live = menuItems.find((item) => item.id === line.id);
        return !live || live.isAvailable === false || line.quantity > Number(live.stock);
    }), [items, menuItems]);

    async function submit(event) {
        event.preventDefault();
        setError("");
        if (name.trim().length < 2) return setError("Name must be at least 2 characters.");
        if (phone.replace(/[^0-9]/g, "").length < 6) return setError("Enter a valid phone number.");
        if (!customerClass.trim()) return setError("Class is required.");
        if (problems.length) return setError("Lower the basket quantities before continuing.");

        setPhase("placing");
        try {
            const response = await fetch("/api/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, phone, customerClass, note, lines: items.map(({ id, quantity }) => ({ id, quantity })) }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || "Could not place the order.");
            setPhase("success");
            sessionStorage.setItem("new-receipt-order", data.id);
            clear();
            window.setTimeout(() => router.push(`/orders/${data.id}`), 850);
        } catch (submitError) {
            setPhase("idle");
            setError(submitError.message);
        }
    }

    if (phase !== "idle") {
        return (
            <div className="checkout-transition fixed inset-0 z-[60] grid place-items-center bg-cream/95 px-4 backdrop-blur-sm">
                <div className="w-full max-w-sm text-center">
                    <div className="mx-auto grid h-16 w-16 place-items-center rounded-full border border-line bg-paper shadow-sm">
                        {phase === "placing" ? <span className="h-7 w-7 animate-spin rounded-full border-2 border-line border-t-clay" /> : <span className="grid h-9 w-9 place-items-center rounded-full bg-moss text-xl font-bold text-cream">✓</span>}
                    </div>
                    <h1 className="mt-5 font-display text-3xl italic text-ink">{phase === "placing" ? "Placing order…" : "Order placed"}</h1>
                    <p className="mt-2 text-sm text-muted">{phase === "placing" ? "Confirming items and stock." : "Preparing your receipt."}</p>
                </div>
            </div>
        );
    }

    if (items.length === 0) {
        return <div className="mx-auto max-w-xl px-4 py-20 text-center"><h1 className="font-display text-4xl italic">Your basket is empty.</h1><Link href="/" className="mt-6 inline-block rounded-md bg-ink px-5 py-3 text-sm font-bold text-cream">Browse the menu</Link></div>;
    }

    return (
        <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_340px]">
            <form onSubmit={submit} className="rounded-lg border border-line bg-paper p-5 sm:p-8">
                <h1 className="font-display text-4xl italic">Checkout</h1>
                <div className="mt-8 grid gap-5">
                    <label className="grid gap-2 text-sm font-bold">Name<input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" className="h-12 rounded-md border border-line bg-cream px-4 transition hover:border-gold focus:border-moss focus:outline-none focus:ring-2 focus:ring-moss/20" required /></label>
                    <label className="grid gap-2 text-sm font-bold">Phone<input value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" inputMode="tel" placeholder="+95" className="h-12 rounded-md border border-line bg-cream px-4 transition hover:border-gold focus:border-moss focus:outline-none focus:ring-2 focus:ring-moss/20" required /></label>
                    <label className="grid gap-2 text-sm font-bold">Class<input value={customerClass} onChange={(event) => setCustomerClass(event.target.value)} placeholder="For example, Secondary 3 - J" className="h-12 rounded-md border border-line bg-cream px-4 transition hover:border-gold focus:border-moss focus:outline-none focus:ring-2 focus:ring-moss/20" required /></label>
                    <label className="grid gap-2 text-sm font-bold">Note <span className="font-normal text-muted">Optional</span><textarea value={note} onChange={(event) => setNote(event.target.value)} maxLength={280} rows={4} className="rounded-md border border-line bg-cream p-4" /></label>
                </div>
                {error && <p className="mt-5 rounded-md bg-[#f4dfd6] p-3 text-sm font-bold text-clay-dark">{error}</p>}
                {problems.length > 0 && <p className="mt-5 text-sm font-bold text-clay-dark">A basket quantity is no longer available.</p>}
                <button type="submit" disabled={phase !== "idle" || problems.length > 0} className="mt-6 h-12 w-full rounded-md bg-clay text-sm font-bold text-cream transition duration-150 hover:-translate-y-0.5 hover:bg-clay-dark hover:shadow-sm active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay">Place order</button>
            </form>
            <aside className="h-fit"><div className="rounded-lg border border-line bg-paper p-5"><h2 className="font-display text-2xl italic">Basket summary</h2><div className="mt-4 divide-y divide-line">{items.map((line) => <div key={line.id} className="flex justify-between gap-4 py-3 text-sm"><span>{line.quantity} × {line.name}</span><strong>{formatPrice(line.price * line.quantity)}</strong></div>)}</div><div className="mt-4 flex justify-between border-t border-line pt-4 font-bold"><span>Total</span><span>{formatPrice(total)}</span></div></div><div className="mt-4"><PaymentMethods /></div></aside>
        </div>
    );
}
