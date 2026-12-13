import { connection } from "next/server";
import { parseOrderPayload } from "../../../lib/order-payload";
import { placeOrder } from "../../../lib/place-order";
import { toErrorResponse } from "../../../lib/api-error";

export async function POST(request) {
    await connection();
    try {
        const body = await request.json();
        const payload = parseOrderPayload(body);
        const id = await placeOrder(payload);
        return Response.json({ id }, { status: 201 });
    } catch (error) {
        return toErrorResponse(error);
    }
}
