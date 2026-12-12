import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageLoader from "@/components/PageLoader";

// All typography uses the Helvetica Neue system stack (see --sans in globals.css).

export const metadata = {
  title: {default: "Rahmad Haris — Website, App & E-commerce Developer", template: "%s — Rahmad Haris"},
  description: "Websites, online stores, platforms and mobile apps — designed and built end to end.",
  other: {"page-type": "service", "site-kind": "other"}, // design-taste-frontend kind declaration: people are hired -> service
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
        <SmoothScroll>
          <Header />
          <main>{children}</main>
          <Footer />
        </SmoothScroll>
        <PageLoader />
      </body>
    </html>
  );
}
