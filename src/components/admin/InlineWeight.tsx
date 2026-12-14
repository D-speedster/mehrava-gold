"use client";

import { useActionState, useEffect, useState } from "react";
import { Check } from "lucide-react";
import { setProductWeight } from "@/app/admin/(panel)/products/actions";

/** Exact weight (grams) editable straight from the product list; saved on Enter or blur. */
export function InlineWeight({ productId, value }: { productId: number; value: string | null }) {
  const [state, action, pending] = useActionState(setProductWeight.bind(null, productId), null);
  const [text, setText] = useState(value ?? "");
  const [saved, setSaved] = useState(value ?? "");

  useEffect(() => {
    if (state?.ok) setSaved(text);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const dirty = text.trim() !== saved;

  return (
    <form
      action={action}
      onBlur={(e) => {
        if (dirty && !pending && !e.currentTarget.contains(e.relatedTarget as Node | null)) e.currentTarget.requestSubmit();
      }}
      className="flex items-center gap-1.5"
    >
      <input
        name="weight"
        value={text}
        onChange={(e) => setText(e.target.value)}
        inputMode="decimal"
        dir="ltr"
        placeholder="—"
        aria-label="وزن دقیق (گرم)"
        // readOnly, not disabled: a disabled field loses focus (a second submit via blur) and is left out of the form data.
        readOnly={pending}
        className={`w-20 rounded-md border px-2 py-1 text-xs text-left outline-none focus:border-brand-primary ${
          state && !state.ok ? "border-red-300 bg-red-50" : "border-slate-200 bg-white"
        }`}
      />
      <span className="w-4" title={state?.message}>
        {pending ? (
          <span className="block w-3 h-3 rounded-full border-2 border-slate-300 border-t-transparent animate-spin" />
        ) : state?.ok && !dirty ? (
          <Check className="w-4 h-4 text-emerald-600" />
        ) : state && !state.ok ? (
          <span className="text-red-600 text-xs">!</span>
        ) : null}
      </span>
    </form>
  );
}
