import type { Metadata } from "next";
import { ArchiveView } from "@/components/ArchiveView";

export const metadata: Metadata = {
  title: "فروشگاه محصولات",
  description:
    "مشاهده و خرید تمامی محصولات طلای ۱۸ عیار گالری مهرآوا: انگشتر، گردنبند، دستبند و النگو، گوشواره، زنجیر و ست.",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  return <ArchiveView initialQuery={params.q ?? ""} />;
}
