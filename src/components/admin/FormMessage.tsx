import type { FormState } from "./form-state";

export function FormMessage({ state }: { state: FormState }) {
  if (!state) return null;
  return (
    <p
      role={state.ok ? "status" : "alert"}
      className={`text-xs rounded-lg px-3 py-2 border ${
        state.ok ? "text-emerald-700 bg-emerald-50 border-emerald-100" : "text-red-600 bg-red-50 border-red-100"
      }`}
    >
      {state.message}
    </p>
  );
}
