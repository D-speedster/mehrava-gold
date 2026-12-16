import { StoreProvider } from "@/context/StoreContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MobileMenu } from "@/components/MobileMenu";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { SearchModal } from "@/components/SearchModal";
import { MiniCartDrawer } from "@/components/MiniCartDrawer";
import { QuickViewModal } from "@/components/QuickViewModal";
import { listCategories } from "@/server/catalog";
import { readEnamadConfig } from "@/components/TrustSeals";

// Every storefront page reads the catalog and live prices from the database at request time.
export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const categories = await listCategories();

  return (
    <div className="min-h-screen flex flex-col bg-surface-page text-alukas-body">
      <StoreProvider categories={categories}>
        {/* Injected right after <body> — matches alukas-child wp_body_open hook */}
        <div id="page" className="pls-site-wrapper flex-1 flex flex-col">
          <Header />
          <main className="flex-1">{children}</main>
          <Footer enamad={readEnamadConfig()} />
        </div>
        <MobileMenu />
        <MobileBottomNav />
        <SearchModal />
        <MiniCartDrawer />
        <QuickViewModal />
      </StoreProvider>
    </div>
  );
}
