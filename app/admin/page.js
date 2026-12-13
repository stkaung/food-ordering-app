import AdminFrame from "../../components/AdminFrame";
import InventoryManager from "../../components/InventoryManager";

export const metadata = { title: "Inventory" };

export default function AdminPage() {
    return <AdminFrame><InventoryManager /></AdminFrame>;
}
