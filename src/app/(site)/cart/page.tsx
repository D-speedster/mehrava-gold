"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { formatTomanFa, toPersianDigits } from "@/lib/persian";
import { formatPriceShort, priceFrom } from "@/lib/price";
import { useStore } from "@/context/StoreContext";
import { OrderRequestForm } from "@/components/OrderRequestForm";

export default function CartPage() {
  const { cart, cartCount, productsLoading, updateQuantity, removeFromCart, clearCart } = useStore();
  const [reference, setReference] = useState<string | null>(null);

  const totalEstimate = cart.reduce(
    (sum, item) => sum + (priceFrom(item.product.price) ?? 0) * item.quantity,
    0
  );

  if (reference !== null) {
    return (
      <div className="pls-container py-16 max-w-lg mx-auto text-center text-white">
        <CheckCircle2 className="w-14 h-14 text-brand-secondary mx-auto mb-4" />
        <h1 className="text-2xl font-heading-bold text-gold mb-2">سفارش شما ثبت شد</h1>
        {reference && (
          <p className="text-sm text-brand-text mb-2">
            شماره پیگیری: <span dir="ltr" className="inline-block font-bold text-brand-secondary">{reference}</span>
          </p>
        )}
        <p className="text-xs text-alukas-muted leading-7 mb-6">
          کارشناسان مهرآوا به‌زودی برای تأیید وزن، قیمت نهایی بر اساس نرخ روز و نحوه‌ی پرداخت با شما تماس می‌گیرند.
        </p>
        <Link href="/shop" className="btn-ghost h-11 px-7 text-sm">
          بازگشت به فروشگاه
        </Link>
      </div>
    );
  }

  return (
    <div className="pb-16 bg-brand-primary text-brand-text">
      <div className="bg-brand-primary-dark border-b border-alukas-border py-8 mb-8">
        <div className="pls-container">
          <h1 className="text-2xl font-heading-bold text-brand-secondary">سبد خرید</h1>
        </div>
      </div>

      <div className="pls-container">
        {cart.length === 0 && productsLoading && cartCount > 0 ? (
          <div className="py-16 text-center text-xs text-alukas-muted">در حال بارگذاری سبد خرید...</div>
        ) : cart.length === 0 ? (
          <div className="py-16 text-center border border-alukas-border bg-brand-primary-dark">
            <ShoppingBag className="w-12 h-12 text-alukas-muted/40 mx-auto mb-3" />
            <p className="text-sm text-brand-text mb-4">سبد خرید شما خالی است.</p>
            <Link
              href="/shop"
              className="inline-block px-7 py-2.5 bg-brand-secondary text-brand-primary text-xs font-bold"
            >
              مشاهده فروشگاه
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 rounded-md overflow-hidden divide-y divide-alukas-border border border-alukas-border bg-brand-primary-dark">
              {cart.map(({ product, quantity }) => {
                const unitPrice = formatPriceShort(product.price);

                return (
                  <div key={product.id} className="p-3 sm:p-4 flex items-start sm:items-center gap-3 sm:gap-4">
                    <Link href={`/product/${product.slug}`} className="w-20 h-20 rounded bg-black overflow-hidden shrink-0">
                      <img src={product.image} alt={product.title} className="w-full h-full object-cover" />
                    </Link>
                    {/* Phones: controls go under the title; larger screens: one row. */}
                    <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                      <div className="flex-1 min-w-0">
                        <Link
                          href={`/product/${product.slug}`}
                          className="block text-sm font-medium text-white hover:text-brand-secondary line-clamp-1"
                        >
                          {product.title}
                        </Link>
                        <div className="text-xs text-alukas-muted mt-0.5 line-clamp-1">
                          {product.category} {product.weightText ? `· ${product.weightText}` : ""}
                        </div>
                        <div className="text-xs font-bold text-brand-secondary mt-1">{unitPrice ?? "استعلام قیمت"}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="inline-flex items-center rounded-sm border border-alukas-border bg-brand-primary">
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, quantity - 1)}
                            className="p-2 hover:bg-surface-elevated text-white"
                            aria-label="کاهش تعداد"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-3 text-xs text-white">{toPersianDigits(quantity)}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, quantity + 1)}
                            className="p-2 hover:bg-surface-elevated text-white"
                            aria-label="افزایش تعداد"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          className="p-2 text-alukas-muted hover:text-red-400"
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

            <div className="lg:col-span-4 rounded-md border border-brand-secondary/25 p-5 sm:p-6 bg-brand-primary-dark h-fit space-y-4">
              <h2 className="text-base font-heading-bold text-brand-secondary pb-3 border-b border-alukas-border">
                خلاصه سبد خرید
              </h2>
              <div className="flex justify-between text-xs text-brand-text">
                <span>تعداد اقلام:</span>
                <span>{toPersianDigits(cart.reduce((s, i) => s + i.quantity, 0))} عدد</span>
              </div>
              {totalEstimate > 0 && (
                <div className="flex justify-between text-sm font-bold text-brand-secondary">
                  <span>جمع برآوردی:</span>
                  <span>{formatTomanFa(totalEstimate)}</span>
                </div>
              )}
              <p className="text-[11px] text-alukas-muted leading-6">
                پرداخت آنلاین فعلاً فعال نیست؛ پس از ثبت، کارشناسان ما برای تأیید وزن دقیق و قیمت نهایی بر اساس نرخ روز با شما تماس می‌گیرند.
              </p>
              <OrderRequestForm
                items={cart.map((i) => ({ id: i.product.id, quantity: i.quantity }))}
                onDone={(ref) => {
                  clearCart();
                  setReference(ref);
                  window.scrollTo({ top: 0 });
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
