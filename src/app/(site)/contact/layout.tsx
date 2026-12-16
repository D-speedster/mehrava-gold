import type { Metadata } from "next";

export const metadata: Metadata = { title: "تماس با ما", description: "آدرس، تلفن و راه‌های ارتباط با گالری طلا و جواهر مهرآوا." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
