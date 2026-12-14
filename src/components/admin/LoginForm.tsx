"use client";

import { useActionState } from "react";
import { login, type LoginState } from "@/app/admin/actions";

const INITIAL: LoginState = { error: null, mobile: "" };

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(login, INITIAL);

  return (
    <form action={action} className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 space-y-4">
      {next && <input type="hidden" name="next" value={next} />}

      <label className="block">
        <span className="block text-xs font-medium text-slate-600 mb-1.5">شماره موبایل</span>
        <input
          name="mobile"
          type="tel"
          inputMode="tel"
          autoComplete="username"
          required
          dir="ltr"
          defaultValue={state.mobile}
          placeholder="09xxxxxxxxx"
          className="admin-input text-left"
        />
      </label>

      <label className="block">
        <span className="block text-xs font-medium text-slate-600 mb-1.5">رمز عبور</span>
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          dir="ltr"
          className="admin-input text-left"
        />
      </label>

      {state.error && (
        <p role="alert" className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
          {state.error}
        </p>
      )}

      <button type="submit" disabled={pending} className="admin-btn-primary w-full">
        {pending ? "در حال ورود..." : "ورود"}
      </button>
    </form>
  );
}
