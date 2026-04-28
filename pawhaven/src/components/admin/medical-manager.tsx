"use client";

import * as React from "react";
import { Plus, Stethoscope, Syringe, Trash2 } from "lucide-react";
import {
  addMedicalRecord,
  addVaccination,
  deleteMedicalRecord,
  deleteVaccination,
} from "@/app/admin/pets/actions";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

type RecordType =
  | "EXAM"
  | "TREATMENT"
  | "SURGERY"
  | "MEDICATION"
  | "NOTE"
  | "OTHER";

interface MedicalItem {
  id: string;
  type: RecordType;
  title: string;
  notes: string | null;
  vetName: string | null;
  recordedAt: Date;
}
interface VaccinationItem {
  id: string;
  vaccine: string;
  administeredAt: Date;
  dueAt: Date | null;
  lotNumber: string | null;
}

const RECORD_TYPES: { value: RecordType; label: string }[] = [
  { value: "EXAM", label: "Exam" },
  { value: "TREATMENT", label: "Treatment" },
  { value: "SURGERY", label: "Surgery" },
  { value: "MEDICATION", label: "Medication" },
  { value: "NOTE", label: "Note" },
  { value: "OTHER", label: "Other" },
];

function fmtDate(d: Date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(d);
}

export function MedicalManager({
  petId,
  initialMedical,
  initialVaccinations,
}: {
  petId: string;
  initialMedical: MedicalItem[];
  initialVaccinations: VaccinationItem[];
}) {
  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <MedicalSection petId={petId} initial={initialMedical} />
      <VaccinationSection petId={petId} initial={initialVaccinations} />
    </div>
  );
}

function MedicalSection({
  petId,
  initial,
}: {
  petId: string;
  initial: MedicalItem[];
}) {
  const [items, setItems] = React.useState(initial);
  const [error, setError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();

  const onAdd = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const form = e.currentTarget;
    setError(null);
    startTransition(async () => {
      const result = await addMedicalRecord(petId, {
        type: fd.get("type") as RecordType,
        title: String(fd.get("title") ?? ""),
        notes: String(fd.get("notes") ?? ""),
        vetName: String(fd.get("vetName") ?? ""),
        recordedAt: String(fd.get("recordedAt") ?? ""),
      });
      if (!result.ok) {
        setError(result.error ?? "Could not add record");
        return;
      }
      // Optimistic prepend
      setItems((prev) => [
        {
          id: `tmp-${Date.now()}`,
          type: fd.get("type") as RecordType,
          title: String(fd.get("title") ?? ""),
          notes: String(fd.get("notes") ?? "") || null,
          vetName: String(fd.get("vetName") ?? "") || null,
          recordedAt: fd.get("recordedAt")
            ? new Date(String(fd.get("recordedAt")))
            : new Date(),
        },
        ...prev,
      ]);
      form.reset();
    });
  };

  const onDelete = (id: string) => {
    if (!confirm("Delete this record?")) return;
    startTransition(async () => {
      const result = await deleteMedicalRecord(id);
      if (!result.ok) {
        setError(result.error ?? "Could not delete");
        return;
      }
      setItems((prev) => prev.filter((x) => x.id !== id));
    });
  };

  return (
    <section>
      <header className="flex items-center gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-cream-200 text-ink">
          <Stethoscope className="h-4 w-4" />
        </span>
        <h2 className="font-display text-2xl tracking-tight">
          Medical records
        </h2>
      </header>

      <form
        onSubmit={onAdd}
        className="mt-5 rounded-3xl border border-ink/10 bg-cream-50 p-5"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="type">Type</Label>
            <Select id="type" name="type" defaultValue="EXAM">
              {RECORD_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="recordedAt">Date</Label>
            <Input id="recordedAt" name="recordedAt" type="date" />
          </div>
        </div>
        <div className="mt-4 grid gap-2">
          <Label htmlFor="title" required>
            Title
          </Label>
          <Input id="title" name="title" required placeholder="e.g. Dental cleaning" />
        </div>
        <div className="mt-4 grid gap-2">
          <Label htmlFor="vetName">Veterinarian</Label>
          <Input id="vetName" name="vetName" placeholder="Dr. Lee" />
        </div>
        <div className="mt-4 grid gap-2">
          <Label htmlFor="notes">Notes</Label>
          <Textarea id="notes" name="notes" rows={3} />
        </div>
        {error ? (
          <p className="mt-3 text-sm text-red-600" role="alert">
            {error}
          </p>
        ) : null}
        <div className="mt-5 flex justify-end">
          <Button type="submit" loading={pending}>
            <Plus className="h-4 w-4" /> Add record
          </Button>
        </div>
      </form>

      <ul className="mt-6 flex flex-col divide-y divide-ink/10 rounded-3xl border border-ink/10 bg-cream-50">
        {items.length === 0 ? (
          <li className="p-6 text-center text-sm text-ink-muted">
            No medical records yet.
          </li>
        ) : null}
        {items.map((it) => (
          <li
            key={it.id}
            className="flex items-start justify-between gap-4 p-5"
          >
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-ink-muted">
                {it.type.toLowerCase()} · {fmtDate(new Date(it.recordedAt))}
              </p>
              <p className="mt-1 font-display text-lg tracking-tight">
                {it.title}
              </p>
              {it.vetName ? (
                <p className="text-xs text-ink-muted">{it.vetName}</p>
              ) : null}
              {it.notes ? (
                <p className="mt-2 text-sm text-ink-muted">{it.notes}</p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => onDelete(it.id)}
              aria-label="Delete record"
              className="text-ink-muted transition hover:text-red-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function VaccinationSection({
  petId,
  initial,
}: {
  petId: string;
  initial: VaccinationItem[];
}) {
  const [items, setItems] = React.useState(initial);
  const [error, setError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();

  const onAdd = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const form = e.currentTarget;
    setError(null);
    startTransition(async () => {
      const result = await addVaccination(petId, {
        vaccine: String(fd.get("vaccine") ?? ""),
        administeredAt: String(fd.get("administeredAt") ?? ""),
        dueAt: String(fd.get("dueAt") ?? ""),
        lotNumber: String(fd.get("lotNumber") ?? ""),
      });
      if (!result.ok) {
        setError(result.error ?? "Could not add");
        return;
      }
      setItems((prev) => [
        {
          id: `tmp-${Date.now()}`,
          vaccine: String(fd.get("vaccine") ?? ""),
          administeredAt: new Date(String(fd.get("administeredAt"))),
          dueAt: fd.get("dueAt")
            ? new Date(String(fd.get("dueAt")))
            : null,
          lotNumber: String(fd.get("lotNumber") ?? "") || null,
        },
        ...prev,
      ]);
      form.reset();
    });
  };

  const onDelete = (id: string) => {
    if (!confirm("Delete this vaccination record?")) return;
    startTransition(async () => {
      const result = await deleteVaccination(id);
      if (!result.ok) {
        setError(result.error ?? "Could not delete");
        return;
      }
      setItems((prev) => prev.filter((x) => x.id !== id));
    });
  };

  return (
    <section>
      <header className="flex items-center gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-cream-200 text-ink">
          <Syringe className="h-4 w-4" />
        </span>
        <h2 className="font-display text-2xl tracking-tight">
          Vaccinations
        </h2>
      </header>

      <form
        onSubmit={onAdd}
        className="mt-5 rounded-3xl border border-ink/10 bg-cream-50 p-5"
      >
        <div className="grid gap-2">
          <Label htmlFor="vaccine" required>
            Vaccine
          </Label>
          <Input
            id="vaccine"
            name="vaccine"
            required
            placeholder="Rabies, DA2PP, Bordetella…"
          />
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="administeredAt" required>
              Date given
            </Label>
            <Input
              id="administeredAt"
              name="administeredAt"
              type="date"
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="dueAt">Next due</Label>
            <Input id="dueAt" name="dueAt" type="date" />
          </div>
        </div>
        <div className="mt-4 grid gap-2">
          <Label htmlFor="lotNumber">Lot number</Label>
          <Input id="lotNumber" name="lotNumber" />
        </div>
        {error ? (
          <p className="mt-3 text-sm text-red-600" role="alert">
            {error}
          </p>
        ) : null}
        <div className="mt-5 flex justify-end">
          <Button type="submit" loading={pending}>
            <Plus className="h-4 w-4" /> Add vaccination
          </Button>
        </div>
      </form>

      <ul className="mt-6 flex flex-col divide-y divide-ink/10 rounded-3xl border border-ink/10 bg-cream-50">
        {items.length === 0 ? (
          <li className="p-6 text-center text-sm text-ink-muted">
            No vaccinations recorded yet.
          </li>
        ) : null}
        {items.map((it) => (
          <li key={it.id} className="flex items-center justify-between gap-4 p-5">
            <div>
              <p className="font-display text-lg tracking-tight">
                {it.vaccine}
              </p>
              <p className="text-xs text-ink-muted">
                Given {fmtDate(new Date(it.administeredAt))}
                {it.dueAt
                  ? ` · next due ${fmtDate(new Date(it.dueAt))}`
                  : ""}
                {it.lotNumber ? ` · lot ${it.lotNumber}` : ""}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onDelete(it.id)}
              aria-label="Delete vaccination"
              className="text-ink-muted transition hover:text-red-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
