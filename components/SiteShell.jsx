"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Header from "./Header";
import BasketDrawer from "./BasketDrawer";

export default function SiteShell({ children }) {
    const pathname = usePathname();
    const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
    const [basketOpen, setBasketOpen] = useState(false);
    return (
        <>
            {!isAdminRoute && <Header onBasketOpen={() => setBasketOpen(true)} />}
            <main>{children}</main>
            {!isAdminRoute && <BasketDrawer key={basketOpen ? "basket-open" : "basket-closed"} open={basketOpen} onClose={() => setBasketOpen(false)} />}
        </>
    );
}
