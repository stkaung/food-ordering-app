"use client";

import { createContext, useContext, useMemo, useRef, useState } from "react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
    const [toast, setToast] = useState(null);
    const timerRef = useRef(null);

    const value = useMemo(() => ({
        showToast(message) {
            setToast(message);
            if (timerRef.current) clearTimeout(timerRef.current);
            timerRef.current = setTimeout(() => setToast(null), 2600);
        },
    }), []);

    return (
        <ToastContext.Provider value={value}>
            {children}
            <div className="no-print pointer-events-none fixed inset-x-0 bottom-5 z-[70] flex justify-center px-4">
                {toast && (
                    <div className="toast-enter max-w-[calc(100vw-2rem)] rounded-md bg-ink px-5 py-3 text-center text-sm font-bold text-cream shadow-xl" role="status" aria-live="polite">
                        {toast}
                    </div>
                )}
            </div>
        </ToastContext.Provider>
    );
}

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) throw new Error("useToast must be used inside ToastProvider");
    return context;
}
