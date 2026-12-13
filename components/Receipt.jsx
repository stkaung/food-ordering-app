"use client";

import { useEffect, useRef, useState } from "react";
import html2canvas from "html2canvas";
import { formatPrice } from "../lib/format";
import { RESTAURANT_NAME } from "../lib/config";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import PaymentMethods from "./PaymentMethods";

async function generateReceiptImage(receiptElement, order) {
    const canvas = await html2canvas(receiptElement, {
        scale: 2,
        backgroundColor: "#fffaf0",
        useCORS: true,
        logging: false,
        ignoreElements: (element) => element.classList?.contains("no-print"),
        onclone: (clonedDocument) => {
            clonedDocument.querySelectorAll("[data-export-exclude]").forEach((element) => element.remove());
            clonedDocument.querySelectorAll('img[alt="KBZ Pay"], img[alt="AYA Pay"]').forEach((image) => {
                image.style.width = "32px";
                image.style.height = "32px";
                image.style.maxWidth = "32px";
                image.style.maxHeight = "32px";
                image.style.objectFit = "contain";
            });
        },
    });

    const blob = await new Promise((resolve, reject) => {
        canvas.toBlob((result) => {
            if (result) resolve(result);
            else reject(new Error("Could not create the receipt image."));
        }, "image/png");
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Simon-Bistro-Receipt-${order.id.slice(0, 6).toUpperCase()}.png`;
    try {
        document.body.append(link);
        link.click();
    } finally {
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
}

export default function Receipt({ orderId }) {
    const [order, setOrder] = useState(null);
    const [error, setError] = useState("");
    const receiptRef = useRef(null);
    const autoDownloadedRef = useRef(false);
    const [downloading, setDownloading] = useState(false);
    const [isNewReceipt, setIsNewReceipt] = useState(false);
    const [downloadError, setDownloadError] = useState("");

    useEffect(() => {
        let active = true;
        fetch(`/api/orders/${orderId}`)
            .then(async (response) => {
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || "Order not found.");
                if (active) {
                    setIsNewReceipt(sessionStorage.getItem("new-receipt-order") === orderId);
                    setOrder(data);
                }
            })
            .catch((fetchError) => active && setError(fetchError.message));
        return () => { active = false; };
    }, [orderId]);

    const date = order?.createdAt ? new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Yangon" }).format(new Date(order.createdAt)) : "";

    useEffect(() => {
        if (!order || !receiptRef.current || autoDownloadedRef.current || !isNewReceipt) return;
        autoDownloadedRef.current = true;
        sessionStorage.removeItem("new-receipt-order");
        void generateReceiptImage(receiptRef.current, order)
            .then(() => setIsNewReceipt(false))
            .catch((imageError) => {
                setDownloadError(imageError.message || "Could not download the receipt image.");
                setIsNewReceipt(false);
            });
    }, [order, orderId, isNewReceipt]);

    async function downloadReceiptImage() {
        if (!receiptRef.current) return;
        setDownloading(true);
        setDownloadError("");
        try {
            await generateReceiptImage(receiptRef.current, order);
        } catch (imageError) {
            setDownloadError(imageError.message || "Could not download the receipt image.");
        } finally {
            setDownloading(false);
        }
    }

    if (error) return <div className="mx-auto max-w-xl p-8 text-center"><p className="font-display text-3xl italic">{error}</p></div>;
    if (!order) return (
        <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6" role="status" aria-live="polite">
            <div className="receipt-loading rounded-lg border border-line bg-paper p-6 shadow-lg sm:p-10">
                <div className="border-l-4 border-line pl-5">
                    <div className="h-3 w-20 animate-pulse rounded bg-line/70" />
                    <div className="mt-3 h-9 w-48 animate-pulse rounded bg-line/80" />
                    <div className="mt-3 h-3 w-28 animate-pulse rounded bg-line/60" />
                </div>
                <div className="mt-8 grid grid-cols-2 gap-x-8 gap-y-5">
                    {[1, 2, 3, 4].map((key) => <div key={key} className="space-y-2"><div className="h-3 w-14 animate-pulse rounded bg-line/60" /><div className="h-5 w-32 max-w-full animate-pulse rounded bg-line/70" /></div>)}
                </div>
                <div className="mt-5 border-y border-line py-4"><div className="h-4 w-4/5 animate-pulse rounded bg-line/60" /></div>
                <div className="mt-6 space-y-3"><div className="flex justify-between"><div className="h-4 w-32 animate-pulse rounded bg-line/60" /><div className="h-4 w-24 animate-pulse rounded bg-line/70" /></div><div className="flex justify-between"><div className="h-4 w-28 animate-pulse rounded bg-line/50" /><div className="h-4 w-20 animate-pulse rounded bg-line/60" /></div></div>
                <div className="mt-5 flex justify-between border-t-2 border-line pt-4"><div className="h-6 w-16 animate-pulse rounded bg-line/70" /><div className="h-6 w-28 animate-pulse rounded bg-line/80" /></div>
                <div className="mt-6 border-t border-line pt-5"><div className="h-3 w-28 animate-pulse rounded bg-line/60" /><div className="mt-3 h-24 animate-pulse rounded-lg border border-line bg-cream" /></div>
                <p className="mt-6 text-center text-xs font-bold uppercase tracking-[0.14em] text-muted">Preparing your receipt…</p>
            </div>
        </div>
    );

    return (
        <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
            <div data-export-exclude className="no-print mb-4 flex items-center justify-between gap-3">
                <Link href="/" className="inline-flex h-10 items-center gap-2 rounded-md border border-line bg-paper px-3.5 text-sm font-bold text-ink transition duration-150 hover:border-moss hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss"><ArrowLeft className="h-4 w-4" aria-hidden="true" />Back to menu</Link>
                {isNewReceipt ? (
                    <p className="text-center text-xs font-bold uppercase tracking-[0.14em] text-moss" role="status" aria-live="polite">Receipt automatically downloaded</p>
                ) : (
                    <button type="button" onClick={downloadReceiptImage} disabled={downloading} className="h-10 rounded-md bg-ink px-4 text-sm font-bold text-cream transition duration-150 hover:-translate-y-0.5 hover:bg-moss active:scale-[0.98] disabled:cursor-wait disabled:opacity-60">{downloading ? "Preparing image…" : "Download receipt image"}</button>
                )}
            </div>
            {downloadError && <p role="alert" className="no-print mb-4 rounded-md bg-[#f4dfd6] p-3 text-sm font-bold text-clay-dark">{downloadError}</p>}
            <article ref={receiptRef} className="rounded-lg border border-line bg-paper p-6 shadow-lg sm:p-10">
                <div className="border-l-4 border-clay pl-5">
                    <p className="text-xs font-bold uppercase tracking-[0.24em] text-clay">Receipt</p>
                    <h1 className="mt-2 font-display text-4xl italic">{RESTAURANT_NAME}</h1>
                    <p className="mt-2 text-sm text-muted">Order #{order.id.slice(0, 6).toUpperCase()}</p>
                </div>
                <div className="mt-8 grid gap-x-8 gap-y-4 text-sm sm:grid-cols-2"><p><strong>Name</strong><br />{order.customerName}</p><p><strong>Phone</strong><br />{order.phone}</p><p><strong>Class</strong><br />{order.customerClass}</p><p><strong>Date</strong><br />{date}</p></div>
                {order.note && <p className="mt-5 border-y border-line py-4 text-sm"><strong>Note</strong><br />{order.note}</p>}
                <div className="mt-6 divide-y divide-line">{order.lines.map((line) => <div key={line.id} className="flex justify-between gap-4 py-3 text-sm"><span>{line.quantity} × {line.name}</span><strong>{formatPrice(line.price * line.quantity)}</strong></div>)}</div>
                <div className="mt-5 flex justify-between border-t-2 border-ink pt-4 text-lg font-bold"><span>Total</span><span>{formatPrice(order.total)}</span></div>
                <div className="mt-6 border-t border-line pt-5">
                    <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-moss">Payment details</p>
                    <PaymentMethods compact />
                </div>
            </article>
        </div>
    );
}
