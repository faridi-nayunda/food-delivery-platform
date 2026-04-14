import type { Metadata } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://carcaretz.co.tz";

export const siteMetadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Car Care TZ \u2014 Gari Lako, Huduma Bora",
    template: "%s | Car Care TZ",
  },
  description:
    "Jukwaa bora la huduma za magari Tanzania. Pata karakana, mafundi, na vipuri kwa urahisi. Tanzania's premier car care platform \u2014 find garages, mechanics, and spare parts easily.",
  keywords: [
    "car care",
    "Tanzania",
    "huduma za magari",
    "karakana",
    "mechanic",
    "fundi",
    "spare parts",
    "vipuri",
    "garage",
    "Dar es Salaam",
    "gari",
  ],
  authors: [{ name: "Car Care TZ" }],
  creator: "Car Care TZ",
  publisher: "Car Care TZ",
  openGraph: {
    type: "website",
    locale: "sw_TZ",
    url: siteUrl,
    siteName: "Car Care TZ",
    title: "Car Care TZ \u2014 Gari Lako, Huduma Bora",
    description:
      "Jukwaa bora la huduma za magari Tanzania. Pata karakana, mafundi, na vipuri kwa urahisi.",
    images: [
      {
        url: "/images/og-image.png",
        width: 1200,
        height: 630,
        alt: "Car Care TZ - Jukwaa la Huduma za Magari",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Car Care TZ \u2014 Gari Lako, Huduma Bora",
    description:
      "Jukwaa bora la huduma za magari Tanzania. Pata karakana, mafundi, na vipuri kwa urahisi.",
    images: ["/images/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.ico",
  },
};
