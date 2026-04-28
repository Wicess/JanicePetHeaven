"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save, Trash2 } from "lucide-react";
import {
  EVENT_TYPES,
  eventSchema,
  type EventValues,
} from "@/lib/event-schema";
import {
  createEvent,
  deleteEvent,
  updateEvent,
} from "@/app/admin/events/actions";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Label, FieldError } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const DEFAULTS: EventValues = {
  slug: "",
  title: "",
  description: "",
  startTime: "",
  endTime: "",
  location: "",
  capacity: "",
  type: "ADOPTION_FAIR",
  coverImage: "",
  isPublished: false,
};

interface Props {
  event?: Partial<EventValues> & { id?: string };
}

export function EventForm({ event }: Props) {
  const isEdit = !!event?.id;
  const router = useRouter();
  const form = useForm<EventValues>({
    resolver: zodResolver(eventSchema),
    defaultValues: { ...DEFAULTS, ...(event ?? {}) },
    mode: "onTouched",
  });

  const [pending, startTransition] = React.useTransition();
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [fieldErr, setFieldErr] = React.useState<Record<string, string>>({});
  const [savedFlash, setSavedFlash] = React.useState(false);

  const { register, handleSubmit, formState } = form;
  const e = formState.errors;

  const onSubmit = handleSubmit((values) => {
    setServerError(null);
    setFieldErr({});
    startTransition(async () => {
      const result = isEdit
        ? await updateEvent(event!.id!, values)
        : await createEvent(values);
      if (result && !result.ok) {
        setServerError(result.error);
        setFieldErr(result.fieldErrors ?? {});
        return;
      }
      if (isEdit) {
        setSavedFlash(true);
        window.setTimeout(() => setSavedFlash(false), 1500);
        router.refresh();
      }
    });
  });

  const onDelete = () => {
    if (!event?.id) return;
    if (
      !confirm(
        "Delete this event? This will remove RSVPs and shifts attached to it.",
      )
    )
      return;
    startTransition(async () => {
      await deleteEvent(event.id!);
    });
  };

  const merged = (key: keyof EventValues, msg?: string) =>
    fieldErr[key as string] ?? msg;

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-8">
      <Section title="Basics">
        <div className="grid gap-5 md:grid-cols-2">
          <Field
            label="Title"
            htmlFor="title"
            required
            error={merged("title", e.title?.message)}
          >
            <Input id="title" {...register("title")} />
          </Field>
          <Field
            label="Slug"
            htmlFor="slug"
            required
            error={merged("slug", e.slug?.message)}
          >
            <Input id="slug" {...register("slug")} />
          </Field>
        </div>
        <Field label="Description" htmlFor="description">
          <Textarea id="description" rows={4} {...register("description")} />
        </Field>
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Type" htmlFor="type">
            <Select id="type" {...register("type")}>
              {EVENT_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Capacity" htmlFor="capacity">
            <Input
              id="capacity"
              type="number"
              inputMode="numeric"
              {...register("capacity")}
            />
          </Field>
        </div>
      </Section>

      <Section title="When & where">
        <div className="grid gap-5 md:grid-cols-2">
          <Field
            label="Start"
            htmlFor="startTime"
            required
            error={merged("startTime", e.startTime?.message)}
          >
            <Input
              id="startTime"
              type="datetime-local"
              {...register("startTime")}
            />
          </Field>
          <Field
            label="End"
            htmlFor="endTime"
            required
            error={merged("endTime", e.endTime?.message)}
          >
            <Input
              id="endTime"
              type="datetime-local"
              {...register("endTime")}
            />
          </Field>
        </div>
        <Field label="Location" htmlFor="location">
          <Input
            id="location"
            {...register("location")}
            placeholder="Zilker Park, Austin TX"
          />
        </Field>
      </Section>

      <Section title="Visibility">
        <Field label="Cover image URL" htmlFor="coverImage">
          <Input
            id="coverImage"
            {...register("coverImage")}
            placeholder="https://images.unsplash.com/…"
          />
        </Field>
        <label className="flex cursor-pointer items-center gap-3 rounded-2xl bg-cream-100/50 px-4 py-3 text-sm">
          <input
            type="checkbox"
            {...register("isPublished")}
            className="h-4 w-4 cursor-pointer rounded border-ink/20 accent-ink"
          />
          <span className="text-ink">
            Published — listed on the public events page
          </span>
        </label>
      </Section>

      {serverError ? (
        <p
          className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          {serverError}
        </p>
      ) : null}

      <div className="sticky bottom-4 flex items-center justify-between gap-3 rounded-full border border-ink/10 bg-cream-50 px-5 py-3 shadow-lg">
        <span className="text-xs text-ink-muted">
          {savedFlash
            ? "Saved ✓"
            : isEdit
              ? "Changes are kept until you save."
              : "Saving creates the event."}
        </span>
        <div className="flex gap-2">
          {isEdit ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onDelete}
              disabled={pending}
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          ) : null}
          <Button type="submit" loading={pending}>
            <Save className="h-4 w-4" />
            {isEdit ? "Save changes" : "Create event"}
          </Button>
        </div>
      </div>
    </form>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-ink/10 bg-cream-50 p-6 md:p-8">
      <h2 className="border-b border-ink/10 pb-4 font-display text-xl tracking-tight">
        {title}
      </h2>
      <div className="mt-5 flex flex-col gap-5">{children}</div>
    </section>
  );
}

function Field({
  label,
  htmlFor,
  required,
  error,
  children,
}: {
  label: string;
  htmlFor?: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={htmlFor} required={required}>
        {label}
      </Label>
      {children}
      <FieldError>{error}</FieldError>
    </div>
  );
}
