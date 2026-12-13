import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";

process.env.FIRESTORE_EMULATOR_HOST ||= "127.0.0.1:8080";

const projectId = "demo-simons-bistro";
const app = getApps().length ? getApps()[0] : initializeApp({ projectId });
const db = getFirestore(app);

const menu = [
    { name: "Tomato Basil Soup", category: "Small Plates", description: "Roasted tomato, basil oil, sourdough.", price: 8500, stock: 12, imageUrl: "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=900&q=80" },
    { name: "Garden Toast", category: "Small Plates", description: "Herbed cheese, cucumber, pickled radish.", price: 9500, stock: 8, imageUrl: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=900&q=80" },
    { name: "Lemon Chicken", category: "Mains", description: "Charred chicken, lemon jus, crisp potatoes.", price: 16500, stock: 10, imageUrl: "https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=900&q=80" },
    { name: "Coconut Curry", category: "Mains", description: "Vegetables, coconut, jasmine rice.", price: 14500, stock: 14, imageUrl: "https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?auto=format&fit=crop&w=900&q=80" },
    { name: "Steak Frites", category: "Mains", description: "Seared beef, pepper butter, hand-cut fries.", price: 22500, stock: 6, imageUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80" },
    { name: "Chocolate Tart", category: "Sweets", description: "Dark chocolate, sea salt, cream.", price: 7000, stock: 9, imageUrl: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80" },
];

const existingItems = await db.collection("items").get();
const deleteBatch = db.batch();
existingItems.docs.forEach((doc) => deleteBatch.delete(doc.ref));
await deleteBatch.commit();

const writeBatch = db.batch();
for (const item of menu) {
    const ref = db.collection("items").doc();
    writeBatch.set(ref, { ...item, imageKey: "", isAvailable: true, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
}
await writeBatch.commit();

console.log(`Seeded ${menu.length} menu items. Orders were preserved.`);
