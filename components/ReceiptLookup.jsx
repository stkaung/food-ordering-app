"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";

export default function ReceiptLookup() {
    const router = useRouter();
    const [orderId, setOrderId] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function submit(event) {
        event.preventDefault();
        const id = orderId.trim().replace(/^#/, "").trim();
        setError("");
        if (id.length < 6) {
            setError("Enter at least 6 characters of the order ID.");
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(`/api/orders/${encodeURIComponent(id)}?lookup=1`);
            if (!response.ok) {
                setError(response.status === 404 ? "No receipt was found for that order ID." : "Could not look up that receipt.");
                return;
            }
            const receipt = await response.json();
            router.push(`/orders/${encodeURIComponent(receipt.id)}`);
        } catch {
            setError("Could not look up that receipt.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="mx-auto max-w-xl px-4 py-10 sm:px-6 sm:py-16">
            <Link href="/" className="mb-5 inline-flex h-10 items-center gap-2 rounded-md border border-line bg-paper px-3.5 text-sm font-bold text-ink transition duration-150 hover:-translate-y-0.5 hover:border-moss hover:bg-cream active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss"><ArrowLeft className="h-4 w-4" aria-hidden="true" />Back to menu</Link>
            <div className="receipt-enter rounded-lg border border-line bg-paper p-6 shadow-sm sm:p-8">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-clay">Receipt lookup</p>
                <h1 className="mt-2 font-display text-4xl italic text-ink">Find an order</h1>
                <p className="mt-3 text-sm leading-6 text-muted">Enter the 6-character receipt number or full order ID.</p>
                <form onSubmit={submit} className="mt-7">
                    <label className="grid gap-2 text-sm font-bold" htmlFor="order-id">Order ID</label>
                    <div className="mt-2 flex gap-2">
                        <input id="order-id" value={orderId} onChange={(event) => setOrderId(event.target.value)} placeholder="For example, 40BANJ…" autoComplete="off" className="h-12 min-w-0 flex-1 rounded-md border border-line bg-cream px-4 font-mono text-sm transition hover:border-gold focus:border-moss focus:outline-none focus:ring-2 focus:ring-moss/20" />
                        <button type="submit" disabled={loading} className="grid h-12 w-12 shrink-0 place-items-center rounded-md bg-ink text-cream transition duration-150 hover:-translate-y-0.5 hover:bg-moss active:scale-95 disabled:cursor-wait disabled:opacity-60" aria-label="Find receipt">
                            {loading ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-cream/40 border-t-cream" /> : <Search className="h-5 w-5" />}
                        </button>
                    </div>
                    {error && <p className="mt-4 rounded-md bg-[#f4dfd6] p-3 text-sm font-bold text-clay-dark">{error}</p>}
                </form>
            </div>
        </div>
    );
}
