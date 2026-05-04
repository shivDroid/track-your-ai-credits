import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Track Your AI Credits",
  description:
    "Single pane of glass for AI platform credits, subscriptions, and renewals.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
