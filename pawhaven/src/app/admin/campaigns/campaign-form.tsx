"use client";

import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { createCampaign, type CampaignState } from "./actions";

const initial: CampaignState = { status: "idle" };

export function CampaignForm({ siteUrl }: { siteUrl: string }) {
  const [state, action, pending] = useActionState(createCampaign, initial);
  const label = (text: string, input: React.ReactNode, hint?: string, className = "") => (
    <label className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <span className="text-sm font-medium">{text}</span>
      {input}
      {hint ? <span className="text-xs text-ink-muted">{hint}</span> : null}
    </label>
  );
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      {label("Name", <Input name="name" required placeholder="Facebook — October Cavapoo litter" />, undefined, "sm:col-span-2")}
      {label("Opens", <Input name="destination" required defaultValue="/" placeholder="/breeds/cavapoo" />, "A page on the site, e.g. /adopt or /breeds/cavapoo")}
      {label("Short name (optional)", <Input name="slug" placeholder="fb-oct" />, `Becomes ${siteUrl.replace(/^https?:\/\//, "")}/r/…`)}
      {label(
        "Where you'll share it",
        <Select name="utmSource" defaultValue="facebook">
          {["facebook", "instagram", "tiktok", "youtube", "whatsapp", "google", "email", "flyer", "qr", "partner", "other"].map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>,
      )}
      {label(
        "Type",
        <Select name="utmMedium" defaultValue="social">
          <option value="social">Social post</option>
          <option value="cpc">Paid ad</option>
          <option value="email">Email</option>
          <option value="print">Print / QR</option>
          <option value="referral">Partner site</option>
        </Select>,
      )}
      {label("Variant (optional)", <Input name="utmContent" placeholder="video-ad, story, banner…" />, "To compare two posts in the same campaign.", "sm:col-span-2")}
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <Button type="submit" loading={pending}>Create link</Button>
        {state.status === "saved" ? (
          <p role="status" className="inline-flex items-center gap-1.5 text-sm text-ink">
            <CheckCircle2 className="h-4 w-4 text-sage-dark" /> /r/{state.slug} is ready — copy it below.
          </p>
        ) : null}
        {state.status === "error" ? <p role="alert" className="text-sm text-red-600">{state.message}</p> : null}
      </div>
    </form>
  );
}

export function CopyLink({ url }: { url: string }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        void navigator.clipboard?.writeText(url);
        const b = e.currentTarget;
        b.textContent = "Copied";
        setTimeout(() => (b.textContent = "Copy link"), 1500);
      }}
      className="inline-flex h-9 items-center rounded-full border border-ink/15 bg-cream-50 px-4 text-sm font-semibold text-ink transition hover:border-ink/40"
    >
      Copy link
    </button>
  );
}
