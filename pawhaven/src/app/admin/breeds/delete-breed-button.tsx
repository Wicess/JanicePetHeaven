"use client";

import * as React from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteBreed } from "./actions";

export function DeleteBreedButton({ id, breed, disabled }: { id: string; breed: string; disabled: boolean }) {
  const [pending, start] = React.useTransition();
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      disabled={disabled || pending}
      title={disabled ? "Has puppies — hide it instead" : `Delete ${breed}`}
      aria-label={`Delete ${breed}`}
      onClick={() => {
        if (!confirm(`Delete ${breed}? Its page goes offline. This cannot be undone.`)) return;
        start(async () => {
          const res = await deleteBreed(id);
          if (!res.ok && res.message) alert(res.message);
        });
      }}
    >
      <Trash2 className="h-4 w-4" />
    </Button>
  );
}
