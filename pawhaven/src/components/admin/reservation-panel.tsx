"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Check,
  Loader2,
  Pencil,
  Send,
  X,
} from "lucide-react";
import type { DepositRail, ReservationState } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { StatusPill } from "@/components/ui/status-pill";
import {
  DEPOSIT_RAILS,
  RESERVATION_STATE_HINT,
  RESERVATION_STATE_LABEL,
  RESERVATION_STATE_TONE,
} from "@/lib/reservations";
import {
  reservationAction,
  type ReservationActionInput,
  type ReservationActionResult,
} from "@/app/admin/reservations/actions";
import { cn } from "@/lib/utils";

const RAIL_ORDER: DepositRail[] = [
  "BANK_TRANSFER",
  "ZELLE",
  "CHECK",
  "CASH_ON_COLLECTION",
];

export interface ReservationPanelProps {
  reservation: {
    id: string;
    reference: string;
    state: ReservationState;
    rail: DepositRail | null;
    accountName: string | null;
    destination: string | null;
    instructions: string | null;
    paymentReference: string | null;
    rejectionReason: string | null;
  };
  petName: string;
  /** Deposit confirmation and refunds are ADMIN-only. */
  canConfirmMoney: boolean;
}

export function ReservationPanel({
  reservation,
  petName,
  canConfirmMoney,
}: ReservationPanelProps) {
  const router = useRouter();
  const [pending, setPending] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<ReservationActionResult | null>(
    null,
  );

  const detailsSent = Boolean(reservation.destination);
  const [editing, setEditing] = React.useState(!detailsSent);

  const [rail, setRail] = React.useState<DepositRail>(
    reservation.rail ?? "BANK_TRANSFER",
  );
  const [destination, setDestination] = React.useState(
    reservation.destination ?? "",
  );
  const [accountName, setAccountName] = React.useState(
    reservation.accountName ?? "",
  );
  const [paymentReference, setPaymentReference] = React.useState(
    reservation.paymentReference ?? "",
  );
  const [rejectReason, setRejectReason] = React.useState("");
  const [rejecting, setRejecting] = React.useState(false);

  const railConfig = DEPOSIT_RAILS[rail];

  // The saved account name fills in as soon as a rail is picked, so the
  // operator only ever types the destination.
  React.useEffect(() => {
    if (!reservation.accountName) setAccountName(DEPOSIT_RAILS[rail].accountName);
  }, [rail, reservation.accountName]);

  async function run(input: ReservationActionInput, key: string) {
    if (pending) return; // a second click while in flight is a no-op
    setPending(key);
    setResult(null);
    try {
      const res = await reservationAction(input);
      setResult(res);
      if (res.ok) {
        setEditing(false);
        setRejecting(false);
        setRejectReason("");
        router.refresh();
      }
    } catch {
      setResult({
        ok: false,
        error: "That did not reach the server. Check your connection and retry.",
      });
    } finally {
      setPending(null);
    }
  }

  const isClosed = ["BALANCE_PAID", "CANCELLED", "REFUNDED"].includes(
    reservation.state,
  );
  const canSendDetails = ["AWAITING_DETAILS", "DETAILS_SENT", "REJECTED"].includes(
    reservation.state,
  );
  const canMarkPaid = ["DETAILS_SENT", "PROOF_SUBMITTED", "REJECTED"].includes(
    reservation.state,
  );
  const canReject = reservation.state === "PROOF_SUBMITTED";

  return (
    <div className="rounded-3xl border border-ink/10 bg-white p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-xl tracking-tight">Deposit</h2>
          <p className="mt-1 text-sm text-ink-muted">
            {RESERVATION_STATE_HINT[reservation.state]}
          </p>
        </div>
        <StatusPill tone={RESERVATION_STATE_TONE[reservation.state]}>
          {RESERVATION_STATE_LABEL[reservation.state]}
        </StatusPill>
      </div>

      {result ? (
        <div
          role="status"
          className={cn(
            "mt-5 rounded-2xl px-4 py-3 text-sm",
            result.ok
              ? "bg-sage/25 text-sage-dark"
              : "bg-terracotta/12 text-terracotta-dark",
          )}
        >
          {result.ok ? result.message : result.error}
        </div>
      ) : null}

      {reservation.state === "REJECTED" && reservation.rejectionReason ? (
        <div className="mt-5 flex items-start gap-3 rounded-2xl bg-terracotta/10 px-4 py-3">
          <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-terracotta-dark" />
          <p className="text-sm text-terracotta-dark">
            {reservation.rejectionReason}
          </p>
        </div>
      ) : null}

      {/* What the buyer says they sent. */}
      {reservation.paymentReference ? (
        <div className="mt-5 rounded-2xl border border-teal/25 bg-teal-soft/60 px-4 py-3">
          <p className="text-xs uppercase tracking-[0.16em] text-teal-dark">
            Buyer&rsquo;s transfer reference
          </p>
          <p className="mt-1 font-mono text-sm text-ink">
            {reservation.paymentReference}
          </p>
          <p className="mt-2 text-xs text-ink-muted">
            Check this against the bank before confirming. Nothing here proves
            payment on its own.
          </p>
        </div>
      ) : null}

      {/* Read-only summary of what was already sent. */}
      {detailsSent && !editing ? (
        <div className="mt-5 space-y-3 rounded-2xl bg-cream-100 px-4 py-4">
          <Row label="Method" value={DEPOSIT_RAILS[reservation.rail ?? rail].label} />
          <Row label="Account name" value={reservation.accountName ?? "—"} />
          <Row label="Sent to" value={reservation.destination ?? "—"} mono />
          {reservation.instructions ? (
            <details className="group">
              <summary className="cursor-pointer list-none text-xs font-medium text-teal-dark">
                What the buyer was told
              </summary>
              <pre className="mt-2 whitespace-pre-wrap font-sans text-xs leading-relaxed text-ink-soft">
                {reservation.instructions}
              </pre>
            </details>
          ) : null}
          {canSendDetails && !isClosed ? (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-dark hover:underline"
            >
              <Pencil className="h-3 w-3" />
              Edit and resend
            </button>
          ) : null}
        </div>
      ) : null}

      {/* Post-details form — one typed value. */}
      {editing && canSendDetails && !isClosed ? (
        <div className="mt-5 space-y-4 rounded-2xl border border-ink/10 p-4">
          <div>
            <Label htmlFor="rail">How is the buyer paying?</Label>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {RAIL_ORDER.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRail(r)}
                  className={cn(
                    "rounded-xl border px-3 py-2 text-left text-sm transition",
                    rail === r
                      ? "border-ink bg-ink text-cream-50"
                      : "border-ink/15 text-ink hover:border-ink/35",
                  )}
                >
                  {DEPOSIT_RAILS[r].label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label htmlFor="destination">{railConfig.destinationLabel}</Label>
            <Input
              id="destination"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder={railConfig.destinationPlaceholder}
              className="mt-1.5 font-mono"
            />
            <p className="mt-1.5 text-xs text-ink-muted">
              This is the only thing you type. The reference, the amounts, the
              refund window and the wording are generated from it.
            </p>
          </div>

          <div>
            <Label htmlFor="accountName">Account holder name</Label>
            <Input
              id="accountName"
              value={accountName}
              onChange={(e) => setAccountName(e.target.value)}
              className="mt-1.5"
            />
          </div>

          <Button
            onClick={() =>
              run(
                {
                  action: "post-details",
                  reservationId: reservation.id,
                  rail,
                  destination,
                  accountName,
                },
                "post-details",
              )
            }
            disabled={pending !== null || destination.trim().length < 3}
            className="w-full"
          >
            {pending === "post-details" ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Send className="mr-2 h-4 w-4" />
            )}
            Send details to buyer
          </Button>
        </div>
      ) : null}

      {/* Settlement. */}
      {!isClosed ? (
        <div className="mt-6 border-t border-ink/10 pt-5">
          {!canConfirmMoney ? (
            <p className="mb-4 rounded-xl bg-cream-200 px-3 py-2 text-xs text-ink-muted">
              Only an admin can confirm that money landed. You can send details
              and chase, but not settle.
            </p>
          ) : null}

          {rejecting ? (
            <div className="space-y-3">
              <Label htmlFor="rejectReason">
                What should the buyer fix?
              </Label>
              <Textarea
                id="rejectReason"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                rows={3}
                placeholder="We could not find a transfer with this reference. Please check the reference you used and send it again."
              />
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  onClick={() => setRejecting(false)}
                  disabled={pending !== null}
                >
                  Back
                </Button>
                <Button
                  onClick={() =>
                    run(
                      {
                        action: "reject",
                        reservationId: reservation.id,
                        reason: rejectReason,
                      },
                      "reject",
                    )
                  }
                  disabled={pending !== null || rejectReason.trim().length < 3}
                  className="flex-1 bg-terracotta-dark hover:bg-terracotta"
                >
                  {pending === "reject" ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  Send rejection
                </Button>
              </div>
            </div>
          ) : (
            <>
              {canMarkPaid ? (
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="paymentReference">
                      Reference on the bank statement{" "}
                      <span className="font-normal text-ink-muted">
                        (optional)
                      </span>
                    </Label>
                    <Input
                      id="paymentReference"
                      value={paymentReference}
                      onChange={(e) => setPaymentReference(e.target.value)}
                      placeholder={reservation.reference}
                      className="mt-1.5 font-mono"
                    />
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Button
                      onClick={() =>
                        run(
                          {
                            action: "mark-deposit-paid",
                            reservationId: reservation.id,
                            paymentReference,
                          },
                          "mark-deposit-paid",
                        )
                      }
                      disabled={pending !== null || !canConfirmMoney}
                      className="flex-1 bg-sage-dark hover:bg-sage-dark/90"
                    >
                      {pending === "mark-deposit-paid" ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Check className="mr-2 h-4 w-4" />
                      )}
                      Deposit received
                    </Button>
                    {canReject ? (
                      <Button
                        variant="secondary"
                        onClick={() => setRejecting(true)}
                        disabled={pending !== null}
                        className="flex-1"
                      >
                        <X className="mr-2 h-4 w-4" />
                        Cannot find it
                      </Button>
                    ) : null}
                  </div>
                </div>
              ) : null}

              {reservation.state === "DEPOSIT_PAID" ? (
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Button
                    onClick={() =>
                      run(
                        {
                          action: "mark-balance-paid",
                          reservationId: reservation.id,
                        },
                        "mark-balance-paid",
                      )
                    }
                    disabled={pending !== null || !canConfirmMoney}
                    className="flex-1 bg-sage-dark hover:bg-sage-dark/90"
                  >
                    {pending === "mark-balance-paid" ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Check className="mr-2 h-4 w-4" />
                    )}
                    Balance paid — {petName} collected
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() =>
                      run(
                        { action: "refund", reservationId: reservation.id },
                        "refund",
                      )
                    }
                    disabled={pending !== null || !canConfirmMoney}
                  >
                    Refund deposit
                  </Button>
                </div>
              ) : null}

              <button
                type="button"
                onClick={() =>
                  run(
                    { action: "cancel", reservationId: reservation.id },
                    "cancel",
                  )
                }
                disabled={pending !== null}
                className="mt-4 text-xs text-ink-muted underline-offset-4 hover:text-terracotta-dark hover:underline disabled:opacity-50"
              >
                Cancel this reservation and release {petName}
              </button>
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}

function Row({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 text-sm">
      <span className="text-ink-muted">{label}</span>
      <span className={cn("text-right text-ink", mono && "font-mono text-xs")}>
        {value}
      </span>
    </div>
  );
}
