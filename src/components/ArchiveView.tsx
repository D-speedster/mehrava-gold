"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Grid, List, Search, SlidersHorizontal, X } from "lucide-react";
import { toPersianDigits } from "@/lib/persian";
import { ProductCard } from "@/components/ProductCard";
import type { CategoryInfo, Product } from "@/types/product";

interface ArchiveViewProps {
  /** Published products of this archive (one category or the whole shop), priced on the server. */
  products: Product[];
  categories: CategoryInfo[];
  /** Number of published products in the whole shop. */
  totalCount: number;
  initialCategory?: CategoryInfo;
  initialQuery?: string;
  /** «light» opens the shop sorted lightest first (home page «طلای سبک» link). */
  initialSort?: "light";
}

type SortOption = "newest" | "weight-asc" | "weight-desc" | "sku";
type WeightFilter = "all" | "under-2" | "2-5" | "5-10" | "over-10";

export function ArchiveView({
  products,
  categories,
  totalCount,
  initialCategory,
  initialQuery = "",
  initialSort,
}: ArchiveViewProps) {
  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [weightFilter, setWeightFilter] = useState<WeightFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>(initialSort === "light" ? "weight-asc" : "newest");
  const [perPage, setPerPage] = useState(12);
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    setPage(1);
  }, [initialCategory?.slug, searchTerm, weightFilter, sortBy, perPage]);

  const filteredProducts = useMemo(() => {
    let list: Product[] = products;

    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.caption.toLowerCase().includes(q)
      );
    }

    if (weightFilter !== "all") {
      list = list.filter((p) => {
        const w = p.weightMin;
        if (w === null) return false;
        if (weightFilter === "under-2") return w < 2;
        if (weightFilter === "2-5") return w >= 2 && w <= 5;
        if (weightFilter === "5-10") return w > 5 && w <= 10;
        if (weightFilter === "over-10") return w > 10;
        return true;
      });
    }

    const sorted = [...list];
    if (sortBy === "weight-asc") {
      sorted.sort((a, b) => (a.weightMin ?? 9999) - (b.weightMin ?? 9999));
    } else if (sortBy === "weight-desc") {
      sorted.sort((a, b) => (b.weightMin ?? -1) - (a.weightMin ?? -1));
    } else if (sortBy === "sku") {
      sorted.sort((a, b) => a.sku.localeCompare(b.sku));
    }

    return sorted;
  }, [products, searchTerm, weightFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / perPage));
  const safePage = Math.min(page, totalPages);
  const paginated = filteredProducts.slice(
    (safePage - 1) * perPage,
    safePage * perPage
  );

  const startIdx = filteredProducts.length === 0 ? 0 : (safePage - 1) * perPage + 1;
  const endIdx = Math.min(safePage * perPage, filteredProducts.length);

  const SidebarContent = (
    <div className="space-y-6">
      {/* Search inside archive */}
      <div className="border border-alukas-border p-4 bg-brand-primary-dark">
        <h3 className="text-sm font-heading-bold text-brand-secondary mb-3 pb-2 border-b border-alukas-border">
          جستجو در محصولات
        </h3>
        <div className="flex border border-brand-secondary/35 bg-brand-primary focus-within:border-brand-secondary">
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="نام یا کد محصول..."
            className="flex-1 px-3 py-2 text-xs bg-transparent text-white placeholder:text-alukas-muted outline-none"
          />
          <span className="px-2.5 flex items-center text-brand-secondary">
            <Search className="w-4 h-4" />
          </span>
        </div>
      </div>

      {/* Categories */}
      <div className="border border-alukas-border p-4 bg-brand-primary-dark">
        <h3 className="text-sm font-heading-bold text-brand-secondary mb-3 pb-2 border-b border-alukas-border">
          دسته‌بندی محصولات
        </h3>
        <ul className="space-y-2 text-xs">
          <li>
            <Link
              href="/shop"
              className={`flex items-center justify-between py-1 transition-colors ${
                !initialCategory
                  ? "text-brand-secondary font-bold"
                  : "text-brand-text hover:text-brand-secondary"
              }`}
            >
              <span>همه محصولات</span>
              <span className="text-alukas-muted">({toPersianDigits(totalCount)})</span>
            </Link>
          </li>
          {categories.map((cat) => {
            const active = initialCategory?.slug === cat.slug;
            return (
              <li key={cat.slug}>
                <Link
                  href={`/product-category/${encodeURIComponent(cat.slug)}`}
                  className={`flex items-center justify-between py-1 transition-colors ${
                    active
                      ? "text-brand-secondary font-bold"
                      : "text-brand-text hover:text-brand-secondary"
                  }`}
                >
                  <span>{cat.name}</span>
                  <span className="text-alukas-muted">({toPersianDigits(cat.count)})</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Weight Filter */}
      <div className="border border-alukas-border p-4 bg-brand-primary-dark">
        <h3 className="text-sm font-heading-bold text-brand-secondary mb-3 pb-2 border-b border-alukas-border">
          فیلتر بر اساس وزن حدودی
        </h3>
        <ul className="space-y-2 text-xs">
          {[
            { id: "all", label: "همه وزن‌ها" },
            { id: "under-2", label: "ظریف (زیر ۲ گرم)" },
            { id: "2-5", label: "متوسط (۲ تا ۵ گرم)" },
            { id: "5-10", label: "وزین (۵ تا ۱۰ گرم)" },
            { id: "over-10", label: "مجلسی و ست (بالای ۱۰ گرم)" },
          ].map((opt) => (
            <li key={opt.id}>
              <label className="flex items-center gap-2 cursor-pointer text-brand-text hover:text-brand-secondary">
                <input
                  type="radio"
                  name="weightFilter"
                  checked={weightFilter === opt.id}
                  onChange={() => setWeightFilter(opt.id as WeightFilter)}
                  className="accent-[#c8a66a]"
                />
                <span>{opt.label}</span>
              </label>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );

  return (
    <div className="pb-12 bg-brand-primary text-brand-text">
      {/* Page Title / Breadcrumb Header */}
      <div className="bg-brand-primary-dark border-b border-alukas-border py-8 mb-8">
        <div className="pls-container">
          <nav aria-label="مسیر راهنما" className="text-xs text-alukas-muted mb-2 flex items-center gap-2">
            <Link href="/" className="hover:text-brand-secondary">
              خانه
            </Link>
            <span>/</span>
            <Link href="/shop" className="hover:text-brand-secondary">
              فروشگاه
            </Link>
            {initialCategory && (
              <>
                <span>/</span>
                <span className="text-brand-secondary font-medium">{initialCategory.name}</span>
              </>
            )}
          </nav>
          <h1 className="text-2xl sm:text-3xl font-heading-bold text-brand-secondary">
            {initialCategory ? initialCategory.name : "فروشگاه گالری مهرآوا"}
          </h1>
          <p className="text-xs sm:text-sm text-brand-text mt-2 max-w-2xl">
            {initialCategory
              ? initialCategory.description
              : "تمامی زیورآلات طلای ۱۸ عیار گالری مهرآوا با تضمین اصالت و فاکتور رسمی."}
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="pls-container grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar — Desktop */}
        <aside className="hidden lg:block lg:col-span-3">{SidebarContent}</aside>

        {/* Products Column */}
        <div className="lg:col-span-9">
          {/* Archive Toolbar */}
          <div className="pls-products-header flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b border-alukas-border">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 border border-brand-secondary/40 text-xs font-medium text-brand-secondary"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>فیلترها</span>
              </button>
              <span className="text-xs text-alukas-muted">
                نمایش {toPersianDigits(startIdx)}–{toPersianDigits(endIdx)} از{" "}
                {toPersianDigits(filteredProducts.length)} محصول
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                aria-label="مرتب‌سازی"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="border border-alukas-border px-2.5 py-1.5 text-xs text-white outline-none bg-brand-primary-dark"
              >
                <option value="newest">مرتب‌سازی: جدیدترین</option>
                <option value="weight-asc">وزن: کم به زیاد</option>
                <option value="weight-desc">وزن: زیاد به کم</option>
                <option value="sku">کد محصول</option>
              </select>

              <select
                aria-label="تعداد در صفحه"
                value={perPage}
                onChange={(e) => setPerPage(Number(e.target.value))}
                className="border border-alukas-border px-2.5 py-1.5 text-xs text-white outline-none bg-brand-primary-dark"
              >
                <option value={12}>نمایش {toPersianDigits(12)}</option>
                <option value={24}>نمایش {toPersianDigits(24)}</option>
                <option value={36}>نمایش {toPersianDigits(36)}</option>
              </select>

              <div className="flex items-center border border-alukas-border">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-label="نمای شبکه‌ای"
                  className={`p-1.5 ${
                    viewMode === "grid"
                      ? "bg-brand-secondary text-brand-primary"
                      : "text-alukas-muted hover:text-white"
                  }`}
                >
                  <Grid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  aria-label="نمای لیستی"
                  className={`p-1.5 ${
                    viewMode === "list"
                      ? "bg-brand-secondary text-brand-primary"
                      : "text-alukas-muted hover:text-white"
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Product Grid / List */}
          {paginated.length === 0 ? (
            <div className="py-16 text-center border border-alukas-border bg-brand-primary-dark">
              <p className="text-sm text-brand-text mb-4">
                محصولی با فیلترهای انتخاب‌شده یافت نشد.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setWeightFilter("all");
                }}
                className="px-5 py-2 bg-brand-secondary text-brand-primary text-xs font-bold"
              >
                پاک کردن فیلترها
              </button>
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
              {paginated.map((product) => (
                <ProductCard key={product.id} product={product} viewMode="grid" />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {paginated.map((product) => (
                <ProductCard key={product.id} product={product} viewMode="list" />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-1.5 mt-10 flex-wrap">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => (
                <button
                  key={pNum}
                  type="button"
                  onClick={() => {
                    setPage(pNum);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className={`min-w-[36px] h-9 px-2.5 text-xs border transition-colors ${
                    pNum === safePage
                      ? "bg-brand-secondary text-brand-primary border-brand-secondary font-bold"
                      : "bg-brand-primary-dark text-brand-text border-alukas-border hover:border-brand-secondary"
                  }`}
                >
                  {toPersianDigits(pNum)}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-[75] flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="relative z-10 w-80 max-w-[85vw] bg-brand-primary h-full overflow-y-auto p-4 border-l border-alukas-border">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-alukas-border">
              <span className="text-sm font-heading-bold text-brand-secondary">
                فیلتر محصولات
              </span>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="بستن فیلتر"
                className="text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {SidebarContent}
          </div>
        </div>
      )}
    </div>
  );
}
