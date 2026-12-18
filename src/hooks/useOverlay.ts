"use client";

import { useEffect, useRef, useState } from "react";

/** Exit animation length; matches the overlay transitions in globals.css. */
export const OVERLAY_EXIT_MS = 280;

/**
 * Open/close state for drawers and modals with enter and exit animations.
 * Keeps the overlay mounted until its exit transition ends, locks page scroll while open,
 * and closes on Escape. Use `data-state={state}` on the root (see .ov-* in globals.css).
 */
export function useOverlay(open: boolean, onClose: () => void) {
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (open) {
      setMounted(true);
      // Two frames: the closed state must be painted once for the transition to run.
      let second = 0;
      const first = requestAnimationFrame(() => {
        second = requestAnimationFrame(() => setVisible(true));
      });
      return () => {
        cancelAnimationFrame(first);
        cancelAnimationFrame(second);
      };
    }
    setVisible(false);
    const timer = setTimeout(() => setMounted(false), OVERLAY_EXIT_MS);
    return () => clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return { mounted, state: visible ? ("open" as const) : ("closed" as const) };
}
