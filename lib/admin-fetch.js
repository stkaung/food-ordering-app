export async function adminFetch(url, options = {}) {
    const response = await fetch(url, {
        cache: "no-store",
        ...options,
        credentials: "same-origin",
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        const error = new Error(data.error || "Request failed");
        if (data.shortages) error.shortages = data.shortages;
        throw error;
    }
    return data;
}
