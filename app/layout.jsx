import "./globals.css";
import {GoogleTagManager} from "@next/third-parties/google";
import {Analytics} from "@vercel/analytics/next";
import {SpeedInsights} from "@vercel/speed-insights/next";
import {SITE_URL} from "@/lib/vocabulary";

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || "GTM-NVB5JXSV";

// Root shell only. The public site's chrome (header, footer, smooth scroll)
// lives in app/(site)/layout.jsx; the admin area has its own shell in
// app/admin/layout.jsx, so the two never share navigation.
export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {default: "Rahmad Haris — Cloud & DevOps Engineer", template: "%s — Rahmad Haris"},
  description: "Cloud and DevOps engineer for websites, stores, platforms and apps. Infrastructure, CI/CD, containers and security, built to run reliably.",
  verification: {google: "9mFWw-GyxdzgRaQPqJWppCojUKD8U6wwpMh2uQZwLE0"},
  openGraph: {
    title: "Rahmad Haris — Cloud & DevOps Engineer",
    description: "Cloud and DevOps engineer for websites, stores, platforms and apps. Infrastructure, CI/CD, containers and security, built to run reliably.",
    url: SITE_URL,
    siteName: "Rahmad Haris",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Rahmad Haris — Cloud & DevOps Engineer",
    description: "Cloud and DevOps engineer for websites, stores, platforms and apps. Infrastructure, CI/CD, containers and security, built to run reliably.",
  },
  other: {"page-type": "service", "site-kind": "other"},
};

export const viewport = {
  colorScheme: "light",
  themeColor: [
    {media: "(prefers-color-scheme: light)", color: "#f2f2f0"},
    {media: "(prefers-color-scheme: dark)", color: "#171717"},
  ],
};

export default function RootLayout({children}) {
  return (
    <html lang="en" data-type="service" suppressHydrationWarning>
      <body>
        {GTM_ID && <GoogleTagManager gtmId={GTM_ID} />}
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
