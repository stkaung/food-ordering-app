import AdminGate from "./AdminGate";
import AdminNav from "./AdminNav";

export default function AdminFrame({ children }) {
    return <><AdminNav /><AdminGate><div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</div></AdminGate></>;
}
