# Simon's Bistro

A Next.js food ordering app with live Firestore menu stock, transactional checkout, printable receipts, and password-protected admin inventory.

## Local setup

Copy `.env.example` to `.env.local`. The example config uses the local Firestore and Authentication emulators:

```bash
cp .env.example .env.local
```

Set `ADMIN_EMAILS` to the comma-separated email addresses allowed to manage the app. Create those email/password accounts in Firebase Authentication (or the Auth emulator), then run:

```bash
npm install
npm run emulators
npm run seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The emulator UI is at [http://localhost:4000](http://localhost:4000).

Seeding resets menu stock and preserves existing orders. The Firestore emulator requires a Java runtime supported by the installed Firebase CLI.

## Firebase project

For a real Firebase project, set `NEXT_PUBLIC_USE_FIRESTORE_EMULATOR=false` and `NEXT_PUBLIC_USE_FIREBASE_EMULATORS=false`, add its web API key, auth domain, project ID, and app ID, and set `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY` from a Firebase service account. Enable Email/Password sign-in in Firebase Authentication and add the admin account emails to `ADMIN_EMAILS`. Admin routes verify Firebase Authentication session cookies against this allowlist; successful sign-in uses a 12-hour, HttpOnly, SameSite=Strict cookie. Use HTTPS in production.

Deploy `firestore.rules` so the client cannot write menu or order data.

## Cloudflare R2

Set `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, and `R2_PUBLIC_BASE_URL`. The public base URL must point to the bucket or custom domain without a trailing slash.

Item creation and editing still work without R2, but image uploads return a clear configuration error.
