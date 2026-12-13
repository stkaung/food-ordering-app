"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminGate({ children }) {
    const router = useRouter();
    const [authorized, setAuthorized] = useState(false);
    const [attempt, setAttempt] = useState(0);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;
        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 10000);

        fetch("/api/admin/session", { cache: "no-store", signal: controller.signal })
            .then((response) => {
                if (!active) return;
                if (response.ok) setAuthorized(true);
                else if (response.status === 401) router.replace("/admin/login");
                else throw new Error("Could not verify the current admin session.");
            })
            .catch(() => {
                if (active) setError("Could not verify your admin session. Check your connection and try again.");
            });
        return () => {
            active = false;
            window.clearTimeout(timeout);
            controller.abort();
        };
    }, [attempt, router]);

    if (authorized) return children;
    if (error) {
        return <div role="alert" className="mx-auto max-w-lg rounded-lg border border-clay/30 bg-[#f4dfd6] p-5 text-sm text-ink">
            <p>{error}</p>
            <button type="button" onClick={() => { setError(""); setAttempt((current) => current + 1); }} className="mt-3 rounded-md border border-line bg-paper px-4 py-2 font-bold transition hover:border-moss hover:text-moss focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss">Try again</button>
        </div>;
    }
    return <div role="status" className="mx-auto max-w-lg py-16 text-center text-sm text-muted">Checking admin session…</div>;
}
