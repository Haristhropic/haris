import "./globals.css";

// Root shell only. The public site's chrome (header, footer, loader, smooth
// scroll) lives in app/(site)/layout.jsx; the admin area has its own shell in
// app/admin/layout.jsx, so the two never share navigation.
export const metadata = {
  title: {default: "Rahmad Haris — Cloud & DevOps Engineer", template: "%s — Rahmad Haris"},
  description: "Cloud and DevOps engineer for websites, stores, platforms and apps. Infrastructure, CI/CD, containers and security, built to run reliably.",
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
      <body>{children}</body>
    </html>
  );
}
