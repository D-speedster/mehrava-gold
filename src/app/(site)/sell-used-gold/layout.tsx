import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "فروش طلای کارکرده",
  description: "مشخصات و تصاویر طلای خود را ثبت کنید تا کارشناسان مهرآوا ارزیابی و قیمت پیشنهادی را اعلام کنند.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
