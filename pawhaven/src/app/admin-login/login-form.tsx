"use client";

import { useActionState } from "react";
import { AlertCircle, Loader2, LogIn } from "lucide-react";
import {
  adminLoginAction,
  type AdminLoginState,
} from "@/app/admin-login/actions";

const initialState: AdminLoginState = {};

export function AdminLoginForm({ redirectTo }: { redirectTo?: string }) {
  const [state, action, pending] = useActionState(
    adminLoginAction,
    initialState,
  );

  return (
    <form action={action} className="grid gap-5">
      {redirectTo ? (
        <input type="hidden" name="redirectTo" value={redirectTo} />
      ) : null}

      {state.error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
          <span>{state.error}</span>
        </div>
      ) : null}

      <div className="grid gap-2">
        <label
          htmlFor="email"
          className="text-xs font-medium uppercase tracking-[0.14em] text-white/50"
        >
          Username or email
        </label>
        <input
          id="email"
          name="email"
          type="text"
          required
          autoComplete="username"
          autoCapitalize="none"
          autoFocus
          spellCheck={false}
          className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-white/40 focus:bg-white/10"
          placeholder="Username or email"
        />
      </div>

      <div className="grid gap-2">
        <label
          htmlFor="password"
          className="text-xs font-medium uppercase tracking-[0.14em] text-white/50"
        >
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-white/40 focus:bg-white/10"
          placeholder="••••••••••••"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="mt-1 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white text-sm font-semibold text-neutral-950 transition hover:bg-white/90 disabled:cursor-not-allowed disabled:bg-white/40"
      >
        {pending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Checking…
          </>
        ) : (
          <>
            <LogIn className="h-4 w-4" />
            Sign in
          </>
        )}
      </button>
    </form>
  );
}
