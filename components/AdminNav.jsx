"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { signOut } from "firebase/auth";
import { ArrowLeft } from "lucide-react";
import { RESTAURANT_NAME } from "../lib/config";
import { auth } from "../lib/firebase/client";

export default function AdminNav() {
    const pathname = usePathname();
    const router = useRouter();
    const [logoutError, setLogoutError] = useState("");
    const [loggingOut, setLoggingOut] = useState(false);
    async function logout() {
        setLoggingOut(true);
        setLogoutError("");
        try {
            const response = await fetch("/api/admin/logout", { method: "POST" });
            if (!response.ok) throw new Error("Could not sign out. Please try again.");
            await signOut(auth);
            router.replace("/admin/login");
        } catch (error) {
            setLogoutError(error.message || "Could not sign out. Please try again.");
        } finally {
            setLoggingOut(false);
        }
    }
    const links = [["/admin", "Inventory"], ["/admin/orders", "Orders"]];
    return (
        <header className="border-b border-line bg-cream">
            <div className="mx-auto flex min-h-20 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
                <Link href="/admin" className="font-display text-2xl italic">{RESTAURANT_NAME}</Link>
                <nav className="flex items-center gap-2" aria-label="Admin navigation">
                    <Link href="/" className="mr-1 flex items-center gap-1.5 rounded-md border border-line px-3 py-2 text-sm font-bold text-ink transition duration-150 hover:border-moss hover:bg-paper hover:text-moss focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss"><ArrowLeft className="h-4 w-4" aria-hidden="true" /><span className="hidden sm:inline">Back to menu</span><span className="sm:hidden">Menu</span></Link>
                    {links.map(([href, label]) => <Link key={href} href={href} className={`rounded-md px-3 py-2 text-sm font-bold transition duration-150 ${pathname === href ? "bg-ink text-cream" : "text-ink hover:bg-paper hover:text-clay-dark"}`}>{label}</Link>)}
                    <button type="button" onClick={logout} disabled={loggingOut} className="ml-2 rounded-md border border-line px-3 py-2 text-sm font-bold transition duration-150 hover:border-clay hover:bg-[#f4dfd6] hover:text-clay-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay disabled:opacity-50">{loggingOut ? "Signing out…" : "Sign out"}</button>
                </nav>
            </div>
            {logoutError && <p role="alert" className="mx-auto max-w-6xl px-4 pb-3 text-sm font-bold text-clay-dark sm:px-6">{logoutError}</p>}
        </header>
    );
}
