import { Plus_Jakarta_Sans } from "next/font/google";
import type { Metadata } from "next";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { CartProvider } from "@/components/providers/CartProvider";
import { WishlistProvider } from "@/components/providers/WishlistProvider";
import BechedawAssistant from "@/components/shared/BechedawAssistant";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Bechedaw.com — Buy & Sell Pre-Owned Goods",
  description:
    "A community marketplace to buy and sell pre-owned items safely and easily.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${jakarta.variable} h-full antialiased`}>
      <body
        suppressHydrationWarning={true}
        className="flex min-h-full flex-col bg-background font-sans text-foreground"
      >
        <AuthProvider>
          <WishlistProvider>
            <CartProvider>
              {children}
              <BechedawAssistant />
              <Toaster theme="light" position="top-right" richColors />
            </CartProvider>
          </WishlistProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
