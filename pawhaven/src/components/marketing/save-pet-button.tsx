"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { toggleSavedPet } from "@/app/actions/saved-pets";
import { cn } from "@/lib/utils";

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
  const [saved, setSaved] = React.useState(initialSaved);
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
        "grid h-10 w-10 place-items-center rounded-full bg-cream-50/85 backdrop-blur transition",
        "hover:bg-cream-50",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink",
        className,
      )}
    >
      <Heart
        className={cn(
          "h-4 w-4 transition",
          saved ? "fill-terracotta text-terracotta" : "text-ink",
        )}
      />
    </button>
  );
}
