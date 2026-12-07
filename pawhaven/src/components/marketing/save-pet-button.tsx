"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { toggleSavedPet } from "@/app/actions/saved-pets";
import { cn } from "@/lib/utils";
import { useMe } from "@/components/layout/me-provider";

export function SavePetButton({
  petId,
  petSlug,
  petName,
  initialSaved,
  className,
}: {
  petId: string;
  petSlug: string;
  petName: string;
  initialSaved: boolean;
  className?: string;
}) {
  const { savedPetIds } = useMe();
  const [saved, setSaved] = React.useState(initialSaved);
  // Pages are cached, so "saved" arrives from /api/me after the first paint.
  React.useEffect(() => {
    if (savedPetIds.includes(petId)) setSaved(true);
  }, [savedPetIds, petId]);
  const [pending, startTransition] = React.useTransition();
  const router = useRouter();

  const onClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Optimistic flip; if action fails or needs auth, we revert.
    const next = !saved;
    setSaved(next);
    startTransition(async () => {
      const result = await toggleSavedPet(petId);
      if (!result.ok) {
        setSaved(saved);
        router.push(
          `/sign-in?redirectTo=${encodeURIComponent(`/adopt/${petSlug}`)}`,
        );
        return;
      }
      setSaved(result.saved);
    });
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      aria-pressed={saved}
      aria-label={saved ? `Unsave ${petName}` : `Save ${petName}`}
      className={cn(
        "grid h-9 w-9 place-items-center rounded-full bg-cream-50 text-ink",
        "shadow-[0_1px_2px_rgba(17,17,15,0.12)] transition-[transform,background-color] duration-200 ease-out",
        "hover:scale-105 active:scale-95 motion-reduce:transition-none motion-reduce:hover:scale-100",
        // 44px touch target around a 36px control.
        "relative before:absolute before:-inset-1 before:content-['']",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-cream-50",
        "disabled:opacity-70",
        className,
      )}
    >
      <Heart
        className={cn(
          "h-[17px] w-[17px] transition-colors duration-200",
          saved ? "fill-terracotta text-terracotta" : "text-ink/80",
        )}
      />
    </button>
  );
}
