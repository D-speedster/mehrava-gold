"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Clock, Loader2, Search, X } from "lucide-react";
import { useProductSearch } from "@/hooks/useProductSearch";
import { useOverlay } from "@/hooks/useOverlay";
import { formatPriceShort } from "@/lib/price";
import { toPersianDigits } from "@/lib/persian";
import { useStore } from "@/context/StoreContext";

const RECENT_KEY = "mehrava_recent_search";
const RECENT_MAX = 5;

function readRecent(): string[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((s): s is string => typeof s === "string").slice(0, RECENT_MAX) : [];
  } catch {
    return [];
  }
}

/**
 * Product search: full screen on phones, a centred panel on larger screens.
 * Category chips narrow the search; with none picked, every category is searched.
 */
export function SearchModal() {
  const router = useRouter();
  const { isSearchOpen, setSearchOpen, categories } = useStore();
  const close = () => setSearchOpen(false);
  const { mounted, state } = useOverlay(isSearchOpen, close);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [recent, setRecent] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const q = query.trim();
  const { results, loading } = useProductSearch(isSearchOpen ? q : "", category ?? "all", 8);

  useEffect(() => {
    if (!isSearchOpen) return;
    setRecent(readRecent());
    // Focus after the panel starts moving, so mobile keyboards open without a jump.
    const t = setTimeout(() => inputRef.current?.focus(), 60);
    return () => clearTimeout(t);
  }, [isSearchOpen]);

  if (!mounted) return null;

  const goToResults = (term: string) => {
    const t = term.trim();
    if (!t) return;
    const next = [t, ...readRecent().filter((r) => r !== t)].slice(0, RECENT_MAX);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      // Storage full or blocked
    }
    close();
    router.push(`/shop?q=${encodeURIComponent(t)}`);
  };

  const clearRecent = () => {
    localStorage.removeItem(RECENT_KEY);
    setRecent([]);
  };

  return (
    <div data-state={state} className="ov-root fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label="جستجوی محصولات">
      <div className="ov-backdrop" onClick={close} />

      <div className="ov-drop relative flex h-full flex-col bg-brand-primary sm:mx-auto sm:mt-[9vh] sm:h-auto sm:max-h-[78vh] sm:w-[min(640px,calc(100vw-2rem))] sm:overflow-hidden sm:rounded-2xl sm:border sm:border-brand-secondary/20 sm:shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            goToResults(query);
          }}
          className="flex items-center gap-2 border-b border-alukas-border px-3 sm:px-4"
        >
          <button type="button" onClick={close} aria-label="بستن جستجو" className="grid h-11 w-9 place-items-center text-brand-text sm:hidden">
            <ArrowRight className="h-5 w-5" />
          </button>
          <Search className="hidden h-5 w-5 shrink-0 text-brand-secondary sm:block" />
          <input
            ref={inputRef}
            type="search"
            enterKeyHint="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="انگشتر، گردنبند یا کد محصول"
            aria-label="عبارت جستجو"
            className="h-14 min-w-0 flex-1 bg-transparent text-base text-white outline-none placeholder:text-alukas-muted [&::-webkit-search-cancel-button]:hidden"
          />
          {loading && <Loader2 className="h-4 w-4 shrink-0 animate-spin text-brand-secondary" />}
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              aria-label="پاک کردن"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-alukas-muted hover:bg-white/5 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={close}
            className="hidden h-7 shrink-0 rounded-md border border-alukas-border px-2 text-[11px] text-alukas-muted hover:text-white sm:block"
          >
            Esc
          </button>
        </form>

        {categories.length > 0 && (
          <div className="no-scrollbar flex gap-2 overflow-x-auto border-b border-alukas-border px-4 py-3">
            {categories.map((c) => {
              const active = category === c.name;
              return (
                <button
                  key={c.slug}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(active ? null : c.name)}
                  className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs transition-colors ${
                    active
                      ? "border-brand-secondary bg-brand-secondary text-brand-primary"
                      : "border-alukas-border text-brand-text hover:border-brand-secondary/60"
                  }`}
                >
                  {c.name}
                </button>
              );
            })}
          </div>
        )}

        <div className="flex-1 overflow-y-auto overscroll-contain">
          {q === "" ? (
            <div className="space-y-6 px-4 py-5">
              {recent.length > 0 && (
                <section>
                  <div className="mb-2 flex items-center justify-between">
                    <h2 className="text-xs text-alukas-muted">جستجوهای اخیر</h2>
                    <button type="button" onClick={clearRecent} className="text-[11px] text-alukas-muted hover:text-white">
                      پاک کردن
                    </button>
                  </div>
                  <ul>
                    {recent.map((r) => (
                      <li key={r}>
                        <button
                          type="button"
                          onClick={() => goToResults(r)}
                          className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-sm text-brand-text hover:bg-white/5"
                        >
                          <Clock className="h-4 w-4 text-alukas-muted" />
                          <span className="truncate">{r}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              <section>
                <h2 className="mb-3 text-xs text-alukas-muted">دسته‌ها</h2>
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                  {categories.map((c) => (
                    <Link
                      key={c.slug}
                      href={`/product-category/${encodeURIComponent(c.slug)}`}
                      onClick={close}
                      className="group flex flex-col items-center gap-2 rounded-xl p-2 text-center hover:bg-white/5"
                    >
                      <img src={c.image} alt="" className="h-14 w-14 rounded-full border border-brand-secondary/30 bg-black object-cover" />
                      <span className="text-xs text-brand-text group-hover:text-white">{c.name}</span>
                    </Link>
                  ))}
                </div>
              </section>
            </div>
          ) : results.length === 0 ? (
            <p className="px-4 py-12 text-center text-sm text-alukas-muted">
              {loading ? "در حال جستجو..." : `برای «${q}» محصولی پیدا نشد. نام دسته یا کد محصول را امتحان کنید.`}
            </p>
          ) : (
            <ul className="p-2">
              {results.map((p) => {
                const price = formatPriceShort(p.price);
                return (
                  <li key={p.id}>
                    <Link
                      href={`/product/${p.slug}`}
                      onClick={close}
                      className="flex items-center gap-3 rounded-xl p-2 hover:bg-white/5"
                    >
                      <img src={p.image} alt="" className="h-14 w-14 shrink-0 rounded-lg bg-black object-cover" />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm text-white">{p.title}</div>
                        <div className="mt-0.5 truncate text-[11px] text-alukas-muted">
                          {p.category}
                          {p.weightText ? `، ${p.weightText}` : ""}
                        </div>
                      </div>
                      {price && <span className="shrink-0 text-xs font-bold text-brand-secondary">{price}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {q !== "" && results.length > 0 && (
          <button
            type="button"
            onClick={() => goToResults(query)}
            className="border-t border-alukas-border py-3.5 text-sm text-brand-secondary hover:bg-white/5"
          >
            همه‌ی نتایج «{q}» در فروشگاه
          </button>
        )}
      </div>
      {/* Keeps the count readable for screen readers as results change. */}
      <span className="sr-only" aria-live="polite">
        {q && !loading ? `${toPersianDigits(results.length)} نتیجه` : ""}
      </span>
    </div>
  );
}
