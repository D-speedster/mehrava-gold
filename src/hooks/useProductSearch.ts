"use client";

import { useEffect, useState } from "react";
import type { Product } from "@/types/product";

const DEBOUNCE_MS = 250;

/** Debounced server-side product search. Returns no results below `minLength` characters. */
export function useProductSearch(query: string, category: string, limit: number, minLength = 1) {
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const q = query.trim();
  const active = q.length >= minLength;

  useEffect(() => {
    if (!active) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      const params = new URLSearchParams({ q, category, limit: String(limit) });
      try {
        const res = await fetch(`/api/products/search?${params}`, { signal: controller.signal });
        if (res.ok) setResults(((await res.json()) as { products: Product[] }).products);
      } catch {
        // Aborted or offline
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [active, q, category, limit]);

  return { results, loading };
}
