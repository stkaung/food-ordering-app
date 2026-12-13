"use client";

import { useState } from "react";

export default function ItemImage({ src, name, className }) {
    const [failedSrc, setFailedSrc] = useState("");

    if (!src || failedSrc === src) {
        return <div className={`${className} grid place-items-center bg-[#d7ceb6]`}><div className="grid h-20 w-20 place-items-center rounded-full border border-ink/20 bg-cream font-display text-3xl italic text-clay" aria-label={`${name} placeholder`}>{name?.slice(0, 1).toUpperCase()}</div></div>;
    }

    return <img src={src} alt={name || "Menu item"} className={className} onError={() => setFailedSrc(src)} />;
}
