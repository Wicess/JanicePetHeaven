import type { Metadata } from "next";
import { AlertTriangle } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin, can } from "@/lib/admin";
import { KENNEL_DEFAULTS, unreplacedKennelPlaceholders } from "@/lib/kennel";
import { refreshKennelSettings } from "@/lib/kennel-settings";
import { SettingsForm } from "./settings-form";
import { PasswordForm } from "./password-form";

export const metadata: Metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const admin = await requireAdmin();
  await refreshKennelSettings(true);

  // Null when the table has not been migrated yet — the form still renders.
  const row = await db.kennelSettings
    .findUnique({ where: { id: "default" } })
    .catch(() => null);

  const d = KENNEL_DEFAULTS;
  const defaults = {
    legalName: d.legalName,
    usdaLicence: d.usdaLicence,
    statePermit: d.statePermit,
    phone: d.phone,
    streetAddress: d.postal.streetAddress,
    addressLocality: d.postal.addressLocality,
    addressRegion: d.postal.addressRegion,
    postalCode: d.postal.postalCode,
    instagramUrl: "",
    facebookUrl: "",
    tiktokUrl: "",
    youtubeUrl: "",
    xUrl: "",
  };
  const values = {
    legalName: row?.legalName ?? "",
    usdaLicence: row?.usdaLicence ?? "",
    statePermit: row?.statePermit ?? "",
    phone: row?.phone ?? "",
    streetAddress: row?.streetAddress ?? "",
    addressLocality: row?.addressLocality ?? "",
    addressRegion: row?.addressRegion ?? "",
    postalCode: row?.postalCode ?? "",
    instagramUrl: row?.instagramUrl ?? "",
    facebookUrl: row?.facebookUrl ?? "",
    tiktokUrl: row?.tiktokUrl ?? "",
    youtubeUrl: row?.youtubeUrl ?? "",
    xUrl: row?.xUrl ?? "",
  };
  const placeholders = unreplacedKennelPlaceholders();

  return (
    <div className="container max-w-4xl py-10 md:py-14">
      <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
        Admin
      </span>
      <h1 className="mt-2 font-display text-4xl tracking-tight md:text-5xl">
        Business details
      </h1>
      <p className="mt-3 max-w-2xl text-sm text-ink-muted">
        Your licence, permit, phone and address appear on every puppy page,
        buyer emails, the PDF information pack and the details Google shows
        for your business. The footer and contact page show the phone,
        address and social icons only once you have saved real ones here.
      </p>

      {placeholders.length > 0 ? (
        <div className="mt-6 flex gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" />
          <p>
            Still using placeholder values for:{" "}
            <strong>{placeholders.join(", ")}</strong>. Replace them before the
            site goes live — a licence number you do not hold must never be
            published.
          </p>
        </div>
      ) : null}

      <div className="mt-8">
        {can(admin.role, "config:write") ? (
          <SettingsForm values={values} defaults={defaults} />
        ) : (
          <p className="rounded-2xl border border-ink/10 bg-cream-50 p-5 text-sm text-ink-muted">
            Only an admin can change these details.
          </p>
        )}
      </div>

      {/* Every operator can change their own password, whatever their role. */}
      <section id="password" aria-labelledby="password-title" className="mt-14 scroll-mt-24 border-t border-ink/10 pt-10">
        <h2 id="password-title" className="font-display text-2xl tracking-tight md:text-3xl">
          Your password
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-ink-muted">
          Signed in as <strong className="text-ink-soft">{admin.email}</strong>. Changing it signs you out on
          every other phone and computer; this one stays signed in.
        </p>
        <div className="mt-6">
          <PasswordForm email={admin.email} />
        </div>
      </section>
    </div>
  );
}
