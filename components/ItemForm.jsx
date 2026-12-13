"use client";

import { useCallback, useEffect, useState } from "react";
import { adminFetch } from "../lib/admin-fetch";
import { useToast } from "../lib/toast-context";

export default function ItemForm({ item, onClose, onSaved }) {
    const [name, setName] = useState(item?.name || "");
    const [category, setCategory] = useState(item?.category || "Food");
    const [description, setDescription] = useState(item?.description || "");
    const [price, setPrice] = useState(item?.price?.toString() || "");
    const [stock, setStock] = useState(item?.stock?.toString() || "0");
    const [isAvailable, setIsAvailable] = useState(item?.isAvailable !== false);
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState(item?.imageUrl || "");
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const { showToast } = useToast();
    const [closing, setClosing] = useState(false);

    const closeForm = useCallback(() => {
        setClosing(true);
        window.setTimeout(onClose, 160);
    }, [onClose]);

    useEffect(() => {
        return () => {
            if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
        };
    }, [preview]);

    useEffect(() => {
        const close = (event) => event.key === "Escape" && closeForm();
        window.addEventListener("keydown", close);
        return () => window.removeEventListener("keydown", close);
    }, [closeForm]);

    async function submit(event) {
        event.preventDefault();
        setError("");
        if (!name.trim()) return setError("Name is required.");
        if (!Number.isInteger(Number(price)) || Number(price) < 0) return setError("Price must be a whole number.");
        if (!Number.isInteger(Number(stock)) || Number(stock) < 0) return setError("Stock must be a whole number.");

        const form = new FormData();
        form.set("name", name);
        form.set("category", category);
        form.set("description", description);
        form.set("price", price);
        form.set("stock", stock);
        form.set("isAvailable", String(isAvailable));
        if (image) form.set("image", image);

        setSaving(true);
        try {
            await adminFetch(item ? `/api/admin/items/${item.id}` : "/api/admin/items", { method: item ? "PUT" : "POST", body: form });
            showToast(item ? `${name} updated` : `${name} added`);
            onSaved();
            closeForm();
        } catch (saveError) {
            setError(saveError.message);
            showToast(saveError.message);
        } finally {
            setSaving(false);
        }
    }

    return <div className={`fixed inset-0 z-50 grid place-items-center bg-ink/35 p-4 ${closing ? "modal-backdrop-exit" : "modal-backdrop-enter"}`}><form onSubmit={submit} className={`max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-lg border border-line bg-paper p-5 shadow-xl sm:p-7 ${closing ? "modal-panel-exit" : "modal-panel-enter"}`}><div className="flex items-center justify-between"><h2 className="font-display text-3xl italic">{item ? "Edit dish" : "Add dish"}</h2><button type="button" onClick={closeForm} className="h-10 w-10 rounded-full border border-line transition hover:border-clay hover:bg-[#f4dfd6] hover:text-clay-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay" aria-label="Close form">×</button></div><div className="mt-6 grid gap-4"><label className="grid gap-2 text-sm font-bold">Name<input value={name} onChange={(event) => setName(event.target.value)} className="h-11 rounded-md border border-line bg-cream px-3" required /></label><label className="grid gap-2 text-sm font-bold">Category<input value={category} onChange={(event) => setCategory(event.target.value)} className="h-11 rounded-md border border-line bg-cream px-3" /></label><label className="grid gap-2 text-sm font-bold">Description<textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={3} className="rounded-md border border-line bg-cream p-3" /></label><div className="grid grid-cols-2 gap-4"><label className="grid gap-2 text-sm font-bold">Price MMK<input type="number" inputMode="numeric" min="0" step="1" value={price} onChange={(event) => setPrice(event.target.value)} className="h-11 rounded-md border border-line bg-cream px-3" required /></label><label className="grid gap-2 text-sm font-bold">Stock<input type="number" inputMode="numeric" min="0" step="1" value={stock} onChange={(event) => setStock(event.target.value)} className="h-11 rounded-md border border-line bg-cream px-3" required /></label></div><label className="flex items-center gap-3 text-sm font-bold"><input type="checkbox" checked={isAvailable} onChange={(event) => setIsAvailable(event.target.checked)} />Available to customers</label><div className="grid gap-3"><label className="grid gap-2 text-sm font-bold">Photo</label><div className="flex items-center gap-4 rounded-lg border border-dashed border-line bg-cream p-4"><div className="h-20 w-20 shrink-0 overflow-hidden rounded-md border border-line bg-paper">{preview ? <img src={preview} alt="Selected dish preview" className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center font-display text-2xl italic text-clay">{name?.slice(0, 1).toUpperCase() || "?"}</div>}</div><label className="cursor-pointer rounded-md border border-moss bg-paper px-4 py-2.5 text-sm font-bold text-ink transition duration-150 hover:bg-moss hover:text-cream focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-moss">Choose image<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(event) => { const file = event.target.files?.[0] || null; setImage(file); if (file) setPreview(URL.createObjectURL(file)); else setPreview(item?.imageUrl || ""); }} className="sr-only" /></label></div><p className="text-xs text-muted">JPEG, PNG, WebP, or GIF. Maximum 4 MB. R2 credentials are required for uploads.</p></div></div>{error && <p className="mt-4 rounded-md bg-[#f4dfd6] p-3 text-sm font-bold text-clay-dark">{error}</p>} <button type="submit" disabled={saving} className="mt-6 h-12 w-full rounded-md bg-clay text-sm font-bold text-cream transition duration-150 hover:-translate-y-0.5 hover:bg-clay-dark hover:shadow-sm active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay">{saving ? "Saving…" : "Save dish"}</button></form ></div >;
}
