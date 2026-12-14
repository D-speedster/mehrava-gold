"use client";

import React from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { calculateEstimatedGoldPrice, formatTomanFa, toPersianDigits } from "@/lib/persian";
import { useStore } from "@/context/StoreContext";

export function MiniCartDrawer() {
  const {
    cart,
    isMiniCartOpen,
    setMiniCartOpen,
    updateQuantity,
    removeFromCart,
    goldRate,
  } = useStore();

  if (!isMiniCartOpen) return null;

  const rate = goldRate?.available && goldRate.rate ? goldRate.rate : null;

  const totalEstimate = cart.reduce((sum, item) => {
    if (!rate || !item.product.weightMin) return sum;
    const est = calculateEstimatedGoldPrice(item.product.weightMin, rate).total;
    return sum + est * item.quantity;
  }, 0);

  return (
    <div className="fixed inset-0 z-[75] flex justify-end">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-[1px]"
        onClick={() => setMiniCartOpen(false)}
      />
      <aside className="relative z-10 w-96 max-w-[90vw] bg-brand-primary text-white h-full flex flex-col shadow-2xl border-r border-alukas-border">
        <div className="flex items-center justify-between px-5 py-4 border-b border-alukas-border bg-brand-primary-dark">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-brand-secondary" />
            <span className="text-sm font-heading-bold text-brand-secondary">سبد خرید شما</span>
          </div>
          <button
            type="button"
            onClick={() => setMiniCartOpen(false)}
            aria-label="بستن سبد خرید"
            className="p-1 text-brand-text hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <ShoppingBag className="w-12 h-12 text-alukas-muted/40 mb-3" />
              <p className="text-sm text-brand-text mb-4">
                سبد خرید شما در حال حاضر خالی است.
              </p>
              <Link
                href="/shop"
                onClick={() => setMiniCartOpen(false)}
                className="px-6 py-2.5 bg-brand-secondary text-brand-primary text-xs font-bold hover:bg-brand-secondary-light transition-colors"
              >
                مشاهده محصولات فروشگاه
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-alukas-border">
              {cart.map(({ product, quantity }) => {
                const unitPrice =
                  rate && product.weightMin
                    ? calculateEstimatedGoldPrice(product.weightMin, rate).total
                    : null;

                return (
                  <div key={product.id} className="py-3.5 flex gap-3">
                    <Link
                      href={`/product/${product.slug}`}
                      onClick={() => setMiniCartOpen(false)}
                      className="w-16 h-16 bg-white shrink-0 overflow-hidden"
                    >
                      <img
                        src={product.image}
                        alt={product.title}
                        className="w-full h-full object-cover"
                      />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/product/${product.slug}`}
                        onClick={() => setMiniCartOpen(false)}
                        className="text-xs font-medium text-white hover:text-brand-secondary line-clamp-2"
                      >
                        {product.title}
                      </Link>
                      <div className="text-[11px] text-alukas-muted mt-0.5">
                        {product.weightText || product.category}
                      </div>
                      {unitPrice ? (
                        <div className="text-xs font-semibold text-brand-secondary mt-1">
                          حدودی {formatTomanFa(unitPrice)}
                        </div>
                      ) : (
                        <div className="text-[11px] text-brand-secondary mt-1">
                          نیازمند استعلام وزن و قیمت نهایی
                        </div>
                      )}
                      <div className="flex items-center justify-between mt-2">
                        <div className="inline-flex items-center border border-alukas-border bg-brand-primary-dark">
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, quantity - 1)}
                            className="p-1 hover:bg-surface-elevated text-white"
                            aria-label="کاهش تعداد"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-xs text-white">
                            {toPersianDigits(quantity)}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, quantity + 1)}
                            className="p-1 hover:bg-surface-elevated text-white"
                            aria-label="افزایش تعداد"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          className="text-alukas-muted hover:text-red-400 p-1"
                          aria-label="حذف"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-4 border-t border-alukas-border bg-brand-primary-dark space-y-3">
            {totalEstimate > 0 && (
              <div className="flex items-center justify-between text-xs">
                <span className="text-brand-text">جمع برآوردی (بر اساس نرخ لحظه‌ای):</span>
                <span className="font-bold text-brand-secondary">
                  {formatTomanFa(totalEstimate)}
                </span>
              </div>
            )}
            <p className="text-[11px] text-alukas-muted">
              وزن دقیق، موجودی و قیمت نهایی پیش از پرداخت نهایی توسط گالری تأیید می‌شود.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/cart"
                onClick={() => setMiniCartOpen(false)}
                className="py-2.5 text-center border border-brand-secondary text-brand-secondary text-xs font-medium hover:bg-brand-secondary hover:text-brand-primary transition-colors"
              >
                مشاهده سبد خرید
              </Link>
              <Link
                href="/cart?checkout=demo"
                onClick={() => setMiniCartOpen(false)}
                className="py-2.5 text-center bg-brand-secondary text-brand-primary text-xs font-bold hover:bg-brand-secondary-light transition-colors"
              >
                ثبت پیش‌سفارش
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
