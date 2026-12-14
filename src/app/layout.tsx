import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import { LiveGoldBar } from "@/components/LiveGoldBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MobileMenu } from "@/components/MobileMenu";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { SearchModal } from "@/components/SearchModal";
import { MiniCartDrawer } from "@/components/MiniCartDrawer";
import { QuickViewModal } from "@/components/QuickViewModal";
import { listCategories } from "@/server/catalog";

// Every page reads the catalog and live prices from the database at request time.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "گالری طلا و جواهر مهرآوا | خرید آنلاین طلای ۱۸ عیار",
    template: "%s | گالری طلا و جواهر مهرآوا",
  },
  description:
    "گالری طلا و جواهر مهرآوا — خرید آنلاین انگشتر، گردنبند، ست و مجموعه، دستبند، گوشواره و زنجیر طلای ۱۸ عیار با قیمت‌گذاری شفاف بر اساس نرخ لحظه‌ای طلا و خرید طلای دست دوم.",
  icons: {
    icon: "/images/brand/favicon.png",
  },
  openGraph: {
    locale: "fa_IR",
    type: "website",
    siteName: "گالری طلا و جواهر مهرآوا",
    title: "گالری طلا و جواهر مهرآوا | خرید آنلاین طلای ۱۸ عیار",
    description:
      "کلکسیون منتخب طلای ۱۸ عیار مهرآوا با نرخ لحظه‌ای طلا، فاکتور رسمی و ارسال بیمه‌شده سراسری.",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const categories = await listCategories();

  return (
    <html lang="fa" dir="rtl">
      <body className="min-h-screen flex flex-col bg-surface-page text-alukas-body antialiased">
        <StoreProvider categories={categories}>
          {/* Injected right after <body> — matches alukas-child wp_body_open hook */}
          <LiveGoldBar />
          <div id="page" className="pls-site-wrapper flex-1 flex flex-col">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
          <MobileMenu />
          <MobileBottomNav />
          <SearchModal />
          <MiniCartDrawer />
          <QuickViewModal />
        </StoreProvider>
      </body>
    </html>
  );
}
