"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { auth } from "../lib/firebase/client";

export default function LoginForm() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        let active = true;
        fetch("/api/admin/session", { cache: "no-store" })
            .then((response) => {
                if (!active) return;
                if (response.ok) router.replace("/admin");
                else if (response.status !== 401) setError("Could not verify the current session. You can still sign in.");
            })
            .catch(() => {
                if (active) setError("Could not check the current session. You can still sign in.");
            });
        return () => { active = false; };
    }, [router]);

    async function submit(event) {
        event.preventDefault();
        setLoading(true);
        setError("");
        let firebaseAuthActive = false;
        try {
            const credential = await signInWithEmailAndPassword(auth, email, password);
            firebaseAuthActive = true;
            const idToken = await credential.user.getIdToken();
            const response = await fetch("/api/admin/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ idToken }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || "Sign-in failed.");
            await signOut(auth);
            firebaseAuthActive = false;
            router.replace("/admin");
        } catch (loginError) {
            if (firebaseAuthActive) {
                try {
                    await signOut(auth);
                } catch {
                    setError("Sign-in failed, and the Firebase session could not be cleared. Please reload and try again.");
                    return;
                }
            }
            if (loginError.code === "auth/invalid-credential" || loginError.code === "auth/invalid-email") {
                setError("Email or password is incorrect.");
            } else {
                setError(loginError.message || "Sign-in failed.");
            }
        } finally {
            setLoading(false);
        }
    }

    return <div className="grid min-h-[70vh] place-items-center px-4"><form onSubmit={submit} className="w-full max-w-md rounded-lg border border-line bg-paper p-6 shadow-sm"><h1 className="font-display text-4xl italic">Admin sign-in</h1><div className="mt-6 grid gap-5"><label className="grid gap-2 text-sm font-bold">Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" className="h-12 rounded-md border border-line bg-cream px-4 transition hover:border-gold focus:border-moss focus:outline-none focus:ring-2 focus:ring-moss/20" required /></label><label className="grid gap-2 text-sm font-bold">Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" className="h-12 rounded-md border border-line bg-cream px-4 transition hover:border-gold focus:border-moss focus:outline-none focus:ring-2 focus:ring-moss/20" required /></label></div>{error && <p className="mt-5 rounded-md bg-[#f4dfd6] p-3 text-sm font-bold text-clay-dark">{error}</p>}<button type="submit" disabled={loading} className="mt-6 h-12 w-full rounded-md bg-ink text-sm font-bold text-cream transition duration-150 hover:-translate-y-0.5 hover:bg-moss hover:shadow-sm active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">{loading ? "Signing in…" : "Sign in"}</button></form></div>;
}
