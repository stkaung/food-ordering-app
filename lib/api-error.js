export function toErrorResponse(error) {
    const status = error?.status && error.status >= 400 && error.status < 600 ? error.status : 500;
    if (status === 500) console.error("API server error:", error);
    const payload = { error: status === 500 ? "Server error" : error.message };
    if (error.shortages) payload.shortages = error.shortages;
    return Response.json(payload, { status });
}
