import Receipt from "../../../components/Receipt";

export const instant = false;

export default async function ReceiptPage({ params }) {
    const { orderId } = await params;
    return <Receipt orderId={orderId} />;
}
