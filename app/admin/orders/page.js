import AdminFrame from "../../../components/AdminFrame";
import OrdersList from "../../../components/OrdersList";

export const metadata = { title: "Orders" };

export default function AdminOrdersPage() {
    return <AdminFrame><OrdersList /></AdminFrame>;
}
