import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VastraBazaar — Meesho-Style Fashion & Apparel Store",
  description:
    "Shop affordable Ethnic Wear, Kurtis, Sarees, Western Dresses, Men's & Kids Wear with Cash on Delivery, Online Payment, Dress Size Charts, and Easy Order Cancellation.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
