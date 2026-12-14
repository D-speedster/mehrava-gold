"use client";

import React from "react";
import { useStore } from "@/context/StoreContext";

export function LiveGoldBar() {
  const { goldRate, goldLoading } = useStore();

  return (
    <div className="mehrava-gold-bar" id="mehrava-gold-bar">
      <span className="mgb-item mgb-label">طلای ۱۸ عیار / گرم</span>
      <span className="mgb-sep">·</span>

      {goldLoading && !goldRate ? (
        <span className="mgb-item mgb-price text-[#777]">در حال دریافت نرخ لحظه‌ای...</span>
      ) : !goldRate || !goldRate.available ? (
        <span className="mgb-item mgb-price mgb-no-rate">نرخ در دسترس نیست</span>
      ) : (
        <>
          <span
            className={`mgb-item mgb-price ${goldRate.isStale ? "mgb-stale" : ""}`}
          >
            {goldRate.priceFormatted}
            {goldRate.isStale && (
              <span className="mgb-stale-label">(آخرین نرخ ثبت‌شده)</span>
            )}
          </span>

          {goldRate.changeText && (
            <>
              <span className="mgb-sep mgb-change-sep">·</span>
              <span className={`mgb-item mgb-change ${goldRate.changeClass}`}>
                {goldRate.changeArrow && (
                  <span className="mgb-arrow">{goldRate.changeArrow} </span>
                )}
                {goldRate.changeText}
              </span>
            </>
          )}

          {goldRate.timeText && (
            <>
              <span className="mgb-sep mgb-time-sep">·</span>
              <span className="mgb-item mgb-time">
                به‌روزرسانی {goldRate.timeText}
              </span>
            </>
          )}
        </>
      )}
    </div>
  );
}
