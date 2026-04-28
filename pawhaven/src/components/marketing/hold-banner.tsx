import { AlertTriangle, Clock, Heart } from "lucide-react";

interface PetForBanner {
  status: string;
  holdUntil: Date | null;
  hasSpecialNeeds: boolean;
  specialNeedsNotes: string | null;
}

const messages: Record<
  string,
  { tone: "info" | "warning" | "neutral"; title: string; body: string }
> = {
  PENDING: {
    tone: "info",
    title: "Adoption pending",
    body: "Someone has applied and the team is reviewing — but a backup application can still help.",
  },
  MEDICAL_HOLD: {
    tone: "warning",
    title: "Medical hold",
    body: "We&apos;re finishing up treatment before this dog can go home. Apply now and we&apos;ll prioritize you when they&apos;re ready.",
  },
  INTAKE: {
    tone: "neutral",
    title: "Just arrived",
    body: "Settling in and getting their first vet visit. Apply now to be at the front of the line.",
  },
  FOSTERED: {
    tone: "neutral",
    title: "Currently in a foster home",
    body: "Meet-and-greets happen at the foster&apos;s home or by video chat.",
  },
};

export function HoldBanner({ pet }: { pet: PetForBanner }) {
  const banners: React.ReactNode[] = [];

  const msg = messages[pet.status];
  if (msg) {
    const Icon =
      msg.tone === "warning"
        ? AlertTriangle
        : msg.tone === "info"
          ? Clock
          : Heart;
    const cls =
      msg.tone === "warning"
        ? "bg-amber-50 border-amber-200 text-amber-900"
        : msg.tone === "info"
          ? "bg-cream-50 border-ink/10 text-ink"
          : "bg-sage/15 border-sage-dark/30 text-sage-dark";

    banners.push(
      <div
        key="status"
        className={`flex gap-4 rounded-3xl border px-5 py-4 ${cls}`}
      >
        <Icon className="mt-0.5 h-5 w-5 flex-shrink-0" aria-hidden />
        <div>
          <p className="font-display text-lg tracking-tight">{msg.title}</p>
          <p className="mt-1 text-sm opacity-90">{msg.body}</p>
        </div>
      </div>,
    );
  }

  if (pet.holdUntil && pet.holdUntil > new Date()) {
    const daysUntil = Math.ceil(
      (pet.holdUntil.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
    );
    banners.push(
      <div
        key="hold"
        className="flex gap-4 rounded-3xl border border-ink/10 bg-cream-50 px-5 py-4 text-ink"
      >
        <Clock className="mt-0.5 h-5 w-5 flex-shrink-0" aria-hidden />
        <div>
          <p className="font-display text-lg tracking-tight">
            Stray hold in effect
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            By state law, this dog must wait{" "}
            {daysUntil === 1 ? "1 more day" : `${daysUntil} more days`} before
            being placed. Apply now and you&apos;ll be first in line.
          </p>
        </div>
      </div>,
    );
  }

  if (pet.hasSpecialNeeds && pet.specialNeedsNotes) {
    banners.push(
      <div
        key="special"
        className="flex gap-4 rounded-3xl border border-terracotta/30 bg-terracotta/10 px-5 py-4 text-terracotta-dark"
      >
        <Heart className="mt-0.5 h-5 w-5 flex-shrink-0" aria-hidden />
        <div>
          <p className="font-display text-lg tracking-tight">
            Looking for someone special
          </p>
          <p className="mt-1 text-sm">{pet.specialNeedsNotes}</p>
        </div>
      </div>,
    );
  }

  if (banners.length === 0) return null;
  return <div className="flex flex-col gap-3">{banners}</div>;
}
