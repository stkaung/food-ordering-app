import { DM_Sans, Fraunces } from "next/font/google";
import "./globals.css";
import { BasketProvider } from "../lib/basket-context";
import { ToastProvider } from "../lib/toast-context";
import SiteShell from "../components/SiteShell";
import { RESTAURANT_NAME } from "../lib/config";

const dmSans = DM_Sans({ variable: "--font-sans", subsets: ["latin"] });
const fraunces = Fraunces({ variable: "--font-display", subsets: ["latin"] });

export const metadata = {
  title: { default: RESTAURANT_NAME, template: `%s | ${RESTAURANT_NAME}` },
  description: "A live neighbourhood menu and checkout for Simon’s Bistro.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${dmSans.variable} ${fraunces.variable}`}>
      <body className="min-h-full bg-cream font-sans text-ink antialiased">
        <ToastProvider>
          <BasketProvider>
            <SiteShell>{children}</SiteShell>
          </BasketProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
