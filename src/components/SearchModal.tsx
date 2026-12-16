"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { useProductSearch } from "@/hooks/useProductSearch";
import { useStore } from "@/context/StoreContext";

export function SearchModal() {
  const { isSearchOpen, setSearchOpen, categories } = useStore();
  const [query, setQuery] = useState("");
  const [selectedCat, setSelectedCat] = useState("all");
  const { results, loading } = useProductSearch(isSearchOpen ? query : "", selectedCat, 12);

  if (!isSearchOpen) return null;

  return (
    <div className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-[2px] flex items-start justify-center pt-16 px-4">
      <div className="bg-brand-primary w-full max-w-2xl shadow-2xl border border-brand-secondary/35 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 bg-brand-primary-dark text-brand-secondary border-b border-alukas-border">
          <span className="text-sm font-heading-bold">جستجو در گالری مهرآوا</span>
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="بستن جستجو"
            className="p-1 text-brand-text hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (query.trim()) {
                setSearchOpen(false);
                window.location.href = `/shop?q=${encodeURIComponent(query.trim())}`;
              }
            }}
            className="flex flex-col sm:flex-row gap-2"
          >
            <select
              value={selectedCat}
              onChange={(e) => setSelectedCat(e.target.value)}
              className="border border-brand-secondary/35 bg-brand-primary-dark px-3 py-2.5 text-xs text-white outline-none"
            >
              <option value="all">همه دسته‌بندی‌ها</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
            <div className="flex-1 flex border border-brand-secondary/35 bg-brand-primary-dark focus-within:border-brand-secondary">
              <input
                type="search"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="نام محصول، کد محصول (مثلاً 14) یا دسته‌بندی..."
                className="flex-1 px-3 py-2.5 text-xs bg-transparent text-white placeholder:text-alukas-muted outline-none"
              />
              <button
                type="submit"
                className="px-4 bg-brand-secondary text-brand-primary font-bold hover:bg-brand-secondary-light transition-colors"
                aria-label="جستجو"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
          </form>

          {query.trim().length > 0 && (
            <div className="mt-4 max-h-80 overflow-y-auto divide-y divide-alukas-border border-t border-alukas-border">
              {results.length === 0 ? (
                <div className="py-8 text-center text-xs text-alukas-muted">
                  {loading ? "در حال جستجو..." : "موردی یافت نشد."}
                </div>
              ) : (
                results.map((p) => (
                  <Link
                    key={p.id}
                    href={`/product/${p.slug}`}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center gap-3 py-2.5 px-2 hover:bg-surface-elevated transition-colors"
                  >
                    <img
                      src={p.image}
                      alt={p.title}
                      className="w-12 h-12 rounded object-cover bg-black"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-medium text-white truncate">
                        {p.title}
                      </div>
                      <div className="text-[11px] text-alukas-muted">
                        <span className="text-brand-secondary">{p.category}</span>{" "}
                        {p.weightText ? `· ${p.weightText}` : ""}
                      </div>
                    </div>
                  </Link>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
