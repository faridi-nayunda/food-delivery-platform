import type { Metadata } from "next";
import { plusJakarta, inter } from "@/lib/fonts";
import { siteMetadata } from "@/lib/metadata";
import "./globals.css";

export const metadata: Metadata = siteMetadata;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sw" className={`${plusJakarta.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-cream font-body text-brown-900 antialiased">
        {children}
      </body>
    </html>
  );
}
