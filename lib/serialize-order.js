import { timestampToIso } from "./serialize";

export function serializeOrder(id, data) {
    return {
        id,
        customerName: data.customerName,
        phone: data.phone,
        note: data.note || "",
        customerClass: data.customerClass || "",
        status: data.status === "fulfilled" ? "fulfilled" : "in_progress",
        lines: data.lines || [],
        total: Number(data.total || 0),
        createdAt: timestampToIso(data.createdAt),
    };
}
