"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CartItem, CategoryInfo, GoldRatePayload, Product } from "@/types/product";
import type { SiteSettings } from "@/lib/site-settings";

interface StoreContextValue {
  categories: CategoryInfo[];
  cart: CartItem[];
  cartCount: number;
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  wishlistIds: number[];
  wishlistProducts: Product[];
  /** True until the saved cart/wishlist products have been loaded from the server. */
  productsLoading: boolean;
  toggleWishlist: (productId: number) => void;
  isInWishlist: (productId: number) => boolean;
  isMiniCartOpen: boolean;
  setMiniCartOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  isMobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;
  goldRate: GoldRatePayload | null;
  goldLoading: boolean;
  refreshGoldRate: () => Promise<boolean>;
  site: SiteSettings;
  headerRateEnabled: boolean;
}

interface CartLine {
  productId: number;
  quantity: number;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

// v2: only product ids are stored; products and prices always come from the server.
const CART_STORAGE_KEY = "mehrava_cart_v2";
const WISHLIST_STORAGE_KEY = "mehrava_wishlist_v2";
const LEGACY_STORAGE_KEYS = ["mehrava_cart_v1", "mehrava_wishlist_v1"];
const GOLD_REFRESH_MS = 300_000; // 5 minutes while a rate is showing
const GOLD_RETRY_MS = 30_000; // 30 seconds while no rate is available, so the bar recovers quickly

function readIds<T>(key: string, isValid: (v: unknown) => v is T): T[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter(isValid) : [];
  } catch {
    return [];
  }
}

const isId = (v: unknown): v is number => Number.isSafeInteger(v) && (v as number) > 0;
const isLine = (v: unknown): v is CartLine =>
  typeof v === "object" && v !== null && isId((v as CartLine).productId) && isId((v as CartLine).quantity);

export function StoreProvider({
  categories,
  site,
  headerRateEnabled,
  children,
}: {
  categories: CategoryInfo[];
  site: SiteSettings;
  headerRateEnabled: boolean;
  children: React.ReactNode;
}) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [wishlistIds, setWishlistIds] = useState<number[]>([]);
  const [products, setProducts] = useState<Record<number, Product>>({});
  const [productsLoading, setProductsLoading] = useState(true);
  const [hydrated, setHydrated] = useState(false);

  const [isMiniCartOpen, setMiniCartOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const [goldRate, setGoldRate] = useState<GoldRatePayload | null>(null);
  const [goldLoading, setGoldLoading] = useState(true);

  useEffect(() => {
    setLines(readIds(CART_STORAGE_KEY, isLine));
    setWishlistIds(readIds(WISHLIST_STORAGE_KEY, isId));
    try {
      LEGACY_STORAGE_KEYS.forEach((k) => localStorage.removeItem(k));
    } catch {
      // Ignore storage errors
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(lines));
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage errors
    }
  }, [lines, wishlistIds, hydrated]);

  /** Fetches the rate and says whether one is available. */
  const refreshGoldRate = useCallback(async (): Promise<boolean> => {
    try {
      const res = await fetch("/api/gold-price", { cache: "no-store" });
      if (!res.ok) return false;
      const payload = (await res.json()) as GoldRatePayload;
      setGoldRate(payload);
      return payload.available;
    } catch {
      return false; // network error: try again soon
    } finally {
      setGoldLoading(false);
    }
  }, []);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    const tick = async () => {
      const available = await refreshGoldRate();
      if (!stopped) timer = setTimeout(tick, available ? GOLD_REFRESH_MS : GOLD_RETRY_MS);
    };
    tick();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [refreshGoldRate]);

  // Load current products (and server prices) for everything in the cart and wishlist.
  // Re-runs when the set of ids changes and whenever the gold rate refreshes.
  const idsKey = useMemo(
    () => [...new Set([...lines.map((l) => l.productId), ...wishlistIds])].sort((a, b) => a - b).join(","),
    [lines, wishlistIds]
  );
  const rateStamp = goldRate?.fetchedAt;

  useEffect(() => {
    if (!hydrated) return;
    if (!idsKey) {
      setProductsLoading(false);
      return;
    }
    const controller = new AbortController();
    (async () => {
      try {
        const res = await fetch(`/api/products?ids=${idsKey}`, { signal: controller.signal, cache: "no-store" });
        if (!res.ok) return;
        const { products: list } = (await res.json()) as { products: Product[] };
        const found = new Set(list.map((p) => p.id));
        setProducts(Object.fromEntries(list.map((p) => [p.id, p])));
        // Drop products that no longer exist or were unpublished.
        setLines((prev) => (prev.every((l) => found.has(l.productId)) ? prev : prev.filter((l) => found.has(l.productId))));
        setWishlistIds((prev) => (prev.every((id) => found.has(id)) ? prev : prev.filter((id) => found.has(id))));
      } catch {
        // Aborted or offline: keep what we have
      } finally {
        if (!controller.signal.aborted) setProductsLoading(false);
      }
    })();
    return () => controller.abort();
  }, [hydrated, idsKey, rateStamp]);

  const addToCart = useCallback((product: Product, quantity = 1) => {
    setProducts((prev) => ({ ...prev, [product.id]: product }));
    setLines((prev) =>
      prev.some((l) => l.productId === product.id)
        ? prev.map((l) => (l.productId === product.id ? { ...l, quantity: l.quantity + quantity } : l))
        : [...prev, { productId: product.id, quantity }]
    );
    setMiniCartOpen(true);
  }, []);

  const removeFromCart = useCallback((productId: number) => {
    setLines((prev) => prev.filter((l) => l.productId !== productId));
  }, []);

  const updateQuantity = useCallback((productId: number, quantity: number) => {
    setLines((prev) =>
      quantity <= 0
        ? prev.filter((l) => l.productId !== productId)
        : prev.map((l) => (l.productId === productId ? { ...l, quantity } : l))
    );
  }, []);

  const clearCart = useCallback(() => setLines([]), []);

  const toggleWishlist = useCallback((productId: number) => {
    setWishlistIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  }, []);

  const isInWishlist = useCallback((productId: number) => wishlistIds.includes(productId), [wishlistIds]);

  const cart = useMemo<CartItem[]>(
    () => lines.flatMap((l) => (products[l.productId] ? [{ product: products[l.productId], quantity: l.quantity }] : [])),
    [lines, products]
  );
  const wishlistProducts = useMemo(
    () => wishlistIds.flatMap((id) => (products[id] ? [products[id]] : [])),
    [wishlistIds, products]
  );
  const cartCount = lines.reduce((sum, l) => sum + l.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        categories,
        cart,
        cartCount,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        wishlistIds,
        wishlistProducts,
        productsLoading,
        toggleWishlist,
        isInWishlist,
        isMiniCartOpen,
        setMiniCartOpen,
        isSearchOpen,
        setSearchOpen,
        isMobileMenuOpen,
        setMobileMenuOpen,
        quickViewProduct,
        setQuickViewProduct,
        goldRate,
        goldLoading,
        refreshGoldRate,
        site,
        headerRateEnabled,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
