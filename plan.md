Simon's Bistro

## Build status

- [x] Scaffold and customer foundation
- [x] Checkout, receipt, and transactional order API
- [x] Admin authentication, inventory, and orders
- [x] Emulator, seed, and environment configuration
- [x] Lint and production build verification
- [ ] Browser verification with running emulators

Greenfield app in this repo. Customers browse a live menu, build a basket, check out, and print a receipt without an account or sign-in. Confirming an order decrements stock in Firestore. Only the admin/inventory manager signs in, and that login is the only auth screen in the app. No payments and no customer accounts.

The restaurant name is Simon's Bistro, set in one config file so it is easy to rename later. It appears in the header, page title, and printed receipt. Currency displays as MMK with prices stored as integer cents.

Stack and shape





Next.js App Router, JavaScript, Tailwind CSS. Custom UI (no component-theme package).



Firebase client SDK for live menu reads. Firebase is used for Firestore only; admin credentials are managed by the app.



Firebase Admin SDK in Route Handlers for every Firestore write (orders, stock, item CRUD). Clients cannot write stock or orders.



Cloudflare R2 for item photos. The admin API uploads with the S3-compatible API (@aws-sdk/client-s3) and stores the public object URL on the item. No Firebase Storage.



Firebase Firestore emulator for local dev, switched off with env vars when a real project is ready.

flowchart LR
  customer[Customer UI] -->|onSnapshot items| firestore[Firestore]
  customer -->|POST order| api[Next.js Route Handlers]
  admin[Admin UI] -->|signed session cookie plus photo| api
  api -->|transaction| firestore
  api -->|PutObject| r2[Cloudflare R2]

Data

items: name, description, category, priceCents, imageUrl, imageKey, stock, isAvailable. imageUrl is the public R2 URL. imageKey is the object key so a replaced or deleted photo can be removed from the bucket.

orders: customer name, phone, class (like which class in school, so it's a text field), optional note, line items snapshotted at purchase (name, price, qty), price, createdAt. Past receipts stay correct if an item is later edited or deleted.

Stock changes in one Firestore transaction: read each item, reject the order if any quantity exceeds stock, decrement, then create the order. A failed check returns which items are short so checkout can refresh the basket.

Security rules: public read on items; no client writes. orders are server-only. Receipts load through GET /api/orders/[orderId].

Customer UI

Customers never sign in. The catalogue, basket, checkout, and receipt are public. Checkout only collects order details (name, phone, optional note, pickup or delivery).





Home catalogue: category filters, cards with photo, price, and stock (12 left or Sold out). Quantity cannot exceed current stock. Menu subscribes with onSnapshot, so another order updates the counts without a refresh.



Basket: desktop side panel and a mobile sheet, persisted in localStorage. If live stock drops below a basket quantity, checkout is blocked until the quantity is lowered.



Checkout: required name and phone, optional note, pickup or delivery. Delivery asks for an address.



Receipt page: order number, time, customer details, line items, total, and a print button. Print CSS hides the site chrome and lays out a counter receipt.

Admin UI

Sign-in exists only at /admin/login. The customer header does not link to it. Admins sign in with Firebase Authentication email and password; the server checks the Firebase ID token against the ADMIN_EMAILS allowlist and issues a 12-hour HttpOnly Firebase session cookie. The menu seed does not manage accounts.





Inventory: create, edit, delete, restock, mark unavailable, and upload a photo. The browser sends the file to the admin API; the server writes it to R2 (R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET, R2_PUBLIC_BASE_URL) and saves the public URL. Replacing or deleting an item deletes the previous object when imageKey is set. Category is a free-text field; the menu builds filters from existing values.



Seeded menu photos use remote placeholder image URLs so the catalogue has pictures without R2 credentials. A real upload needs those env vars and a public R2 bucket or custom domain.



Recent orders list, read-only, so a manager can see what reduced the stock.

Key files





app/page.js catalogue



app/checkout/page.js, app/orders/[orderId]/page.js



app/admin/page.js, app/admin/login/page.js, app/admin/orders/page.js



app/api/orders/route.js transaction



app/api/admin/items/route.js and app/api/admin/items/[itemId]/route.js



lib/firebase/client.js, lib/firebase/admin.js, lib/r2.js



lib/basket-context.js



firestore.rules, .env.example



scripts/seed.mjs sample menu



README.md emulator startup, Firebase project env, and the R2 bucket plus public URL setup

Verification

Seed the emulator, then in the browser: add items to the basket, place a pickup order and a delivery order, print-preview the receipt, confirm stock fell, and from a second view confirm the catalogue updated. Then sign in as admin, add an item, edit stock, delete an item, and confirm the menu follows. Also hit the short-stock path by ordering more than remains. Photo upload to R2 is checked when R2 env vars are present; without them, admin save still works for the other fields and seeded photos still render.