"use client";

import { useState, useTransition } from "react";
import { setOrderStatus } from "./actions";

const OPTIONS: { value: string; label: string }[] = [
  { value: "PENDING", label: "Awaiting payment" },
  { value: "PAID", label: "Paid" },
  { value: "FULFILLED", label: "Packing" },
  { value: "SHIPPED", label: "Shipped" },
  { value: "DELIVERED", label: "Delivered" },
  { value: "CANCELED", label: "Canceled" },
  { value: "REFUNDED", label: "Refunded" },
];

export function OrderStatusSelect({ orderId, status }: { orderId: string; status: string }) {
  const [value, setValue] = useState(status);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  return (
    <div className="flex flex-col items-end gap-1">
      <label className="sr-only" htmlFor={`status-${orderId}`}>
        Order status
      </label>
      <select
        id={`status-${orderId}`}
        value={value}
        disabled={pending}
        onChange={(e) => {
          const next = e.target.value;
          const prev = value;
          setValue(next);
          setError(null);
          start(async () => {
            const res = await setOrderStatus(orderId, next);
            if (!res.ok) {
              setValue(prev);
              setError(res.error);
            }
          });
        }}
        className="min-h-10 rounded-full border border-ink/15 bg-white px-3 text-sm text-ink disabled:opacity-60"
      >
        {OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {error ? <p className="max-w-[14rem] text-right text-xs text-terracotta-dark">{error}</p> : null}
    </div>
  );
}
