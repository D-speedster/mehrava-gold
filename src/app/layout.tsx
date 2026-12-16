import type { Metadata } from "next";
import "./globals.css";
import { getSiteSettings } from "@/server/site-settings";
import { siteUrl } from "@/lib/site-url";

/** Site title and description come from the admin panel (تنظیمات سایت → سئو). */
export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getSiteSettings();
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: seo.title, template: `%s | ${seo.siteName}` },
    description: seo.description || undefined,
    icons: { icon: "/images/brand/favicon.png" },
    openGraph: {
      locale: "fa_IR",
      type: "website",
      siteName: seo.siteName,
      title: seo.title,
      description: seo.description || undefined,
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl">
      <body className="antialiased">{children}</body>
    </html>
  );
}
