"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, Undo2, Wallet } from "lucide-react";
import {
  setEnquiryHandled,
  startReservationFromEnquiry,
} from "@/app/admin/enquiries/actions";
import { cn } from "@/lib/utils";

/**
 * One lead, with a follow-up toggle.
 *
 * Handled rows fade rather than disappear — the list is ordered unhandled
 * first, so they sink on the next load without vanishing mid-click.
 */
export function EnquiryRow({
  id,
  handled: initialHandled,
  children,
}: {
  id: string;
  handled: boolean;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [handled, setHandled] = React.useState(initialHandled);
  const [pending, startTransition] = React.useTransition();
  const [opening, setOpening] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const toggle = () => {
    const next = !handled;
    setHandled(next);
    startTransition(async () => {
      const result = await setEnquiryHandled(id, next);
      if (!result.ok) setHandled(!next);
    });
  };

  const openReservation = async () => {
    if (opening) return;
    setOpening(true);
    setError(null);
    const result = await startReservationFromEnquiry(id);
    if (result.ok) {
      router.push(`/admin/reservations/${result.reservationId}`);
    } else {
      setError(result.error);
      setOpening(false);
    }
  };

  return (
    <li
      className={cn(
        "rounded-3xl border bg-cream-50 p-5 transition md:p-6",
        handled ? "border-ink/5 opacity-60" : "border-ink/10",
      )}
    >
      {children}

      {error ? (
        <p className="mt-3 rounded-2xl bg-terracotta/12 px-4 py-2.5 text-xs text-terracotta-dark">
          {error}
        </p>
      ) : null}

      <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-cream-200 pt-4">
        <button
          type="button"
          onClick={openReservation}
          disabled={opening}
          className="inline-flex items-center gap-1.5 rounded-full border border-teal/40 px-4 py-2 text-xs font-semibold text-teal-dark transition hover:bg-teal-soft disabled:opacity-50"
        >
          <Wallet className="h-3.5 w-3.5" />
          {opening ? "Opening…" : "Start reservation"}
        </button>
        <button
          type="button"
          onClick={toggle}
          disabled={pending}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition",
            "disabled:opacity-50",
            handled
              ? "border border-ink/15 text-ink-muted hover:text-ink"
              : "bg-ink text-cream-50 hover:bg-ink-soft",
          )}
        >
          {handled ? (
            <>
              <Undo2 className="h-3.5 w-3.5" /> Reopen
            </>
          ) : (
            <>
              <Check className="h-3.5 w-3.5" /> Mark followed up
            </>
          )}
        </button>
      </div>
    </li>
  );
}
