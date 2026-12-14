import type { Metadata } from "next";
import "./globals.css";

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
