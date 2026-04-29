"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  CalendarPlus,
  Check,
  CircleDot,
  Pause,
  Save,
  Video,
  X,
} from "lucide-react";
import {
  completeAdoption,
  saveDecisionNotes,
  scheduleMeetGreet,
  updateApplicationStatus,
  updateMeetGreetStatus,
} from "@/app/admin/applications/actions";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn, formatCurrency } from "@/lib/utils";

type ApplicationStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "DECLINED"
  | "ON_HOLD"
  | "WITHDRAWN"
  | "COMPLETED";

type MeetGreetMode = "IN_PERSON" | "VIDEO";
type MeetGreetStatus =
  | "SCHEDULED"
  | "COMPLETED"
  | "NO_SHOW"
  | "CANCELED"
  | "RESCHEDULED";

interface MeetGreet {
  id: string;
  scheduledAt: Date;
  mode: MeetGreetMode;
  location: string | null;
  videoUrl: string | null;
  status: MeetGreetStatus;
  notes: string | null;
}

const STATUS_LABEL: Record<ApplicationStatus, string> = {
  DRAFT: "Draft",
  SUBMITTED: "Submitted",
  UNDER_REVIEW: "Under review",
  APPROVED: "Approved",
  DECLINED: "Declined",
  ON_HOLD: "On hold",
  WITHDRAWN: "Withdrawn",
  COMPLETED: "Adopted",
};

const STATUS_TONE: Record<
  ApplicationStatus,
  "warning" | "sage" | "muted" | "terracotta"
> = {
  DRAFT: "muted",
  SUBMITTED: "warning",
  UNDER_REVIEW: "warning",
  APPROVED: "sage",
  DECLINED: "muted",
  ON_HOLD: "terracotta",
  WITHDRAWN: "muted",
  COMPLETED: "sage",
};

const QUICK_ACTIONS: {
  next: ApplicationStatus;
  label: string;
  tone: "primary" | "secondary" | "outline" | "destructive" | "terracotta";
  icon: React.ElementType;
  fromStatuses: ApplicationStatus[];
}[] = [
  {
    next: "UNDER_REVIEW",
    label: "Take ownership",
    tone: "primary",
    icon: CircleDot,
    fromStatuses: ["SUBMITTED"],
  },
  {
    next: "APPROVED",
    label: "Approve",
    tone: "primary",
    icon: Check,
    fromStatuses: ["SUBMITTED", "UNDER_REVIEW", "ON_HOLD"],
  },
  {
    next: "ON_HOLD",
    label: "Hold for follow-up",
    tone: "outline",
    icon: Pause,
    fromStatuses: ["SUBMITTED", "UNDER_REVIEW"],
  },
  {
    next: "DECLINED",
    label: "Decline",
    tone: "destructive",
    icon: X,
    fromStatuses: ["SUBMITTED", "UNDER_REVIEW", "ON_HOLD", "APPROVED"],
  },
];

export function ApplicationControls({
  applicationId,
  status: initialStatus,
  decisionNotes,
  petAdoptionFeeCents,
  meetGreets: initialMeets,
}: {
  applicationId: string;
  status: ApplicationStatus;
  decisionNotes: string | null;
  petAdoptionFeeCents: number;
  meetGreets: MeetGreet[];
}) {
  const router = useRouter();
  const [status, setStatus] = React.useState<ApplicationStatus>(initialStatus);
  const [pending, startTransition] = React.useTransition();
  const [error, setError] = React.useState<string | null>(null);
  const [meets, setMeets] = React.useState(initialMeets);

  const onTransition = (next: ApplicationStatus) => {
    setError(null);
    startTransition(async () => {
      const result = await updateApplicationStatus(applicationId, next);
      if (!result.ok) {
        setError(result.error ?? "Could not update status");
        return;
      }
      setStatus(next);
      router.refresh();
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-3xl border border-ink/10 bg-cream-50 p-6">
        <div className="flex items-center justify-between">
          <p className="text-xs uppercase tracking-[0.16em] text-ink-muted">
            Current status
          </p>
          <Badge variant={STATUS_TONE[status]}>{STATUS_LABEL[status]}</Badge>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {QUICK_ACTIONS.filter((a) =>
            a.fromStatuses.includes(status),
          ).map((a) => (
            <Button
              key={a.next}
              type="button"
              size="sm"
              variant={a.tone}
              onClick={() => onTransition(a.next)}
              disabled={pending}
            >
              <a.icon className="h-4 w-4" />
              {a.label}
            </Button>
          ))}
        </div>

        {error ? (
          <p className="mt-3 text-sm text-red-600" role="alert">
            {error}
          </p>
        ) : null}
      </div>

      {status === "APPROVED" || status === "COMPLETED" ? (
        <CompleteAdoptionCard
          applicationId={applicationId}
          petAdoptionFeeCents={petAdoptionFeeCents}
          completed={status === "COMPLETED"}
        />
      ) : null}

      <NotesCard
        applicationId={applicationId}
        initialNotes={decisionNotes}
      />

      <MeetGreetCard
        applicationId={applicationId}
        initialMeets={meets}
        onChange={setMeets}
      />
    </div>
  );
}

function NotesCard({
  applicationId,
  initialNotes,
}: {
  applicationId: string;
  initialNotes: string | null;
}) {
  const [notes, setNotes] = React.useState(initialNotes ?? "");
  const [pending, startTransition] = React.useTransition();
  const [savedFlash, setSavedFlash] = React.useState(false);

  const onSave = () => {
    startTransition(async () => {
      const result = await saveDecisionNotes(applicationId, notes);
      if (result.ok) {
        setSavedFlash(true);
        window.setTimeout(() => setSavedFlash(false), 1500);
      }
    });
  };

  return (
    <div className="rounded-3xl border border-ink/10 bg-cream-50 p-6">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg tracking-tight">
          Internal notes
        </h3>
        {savedFlash ? (
          <span className="text-xs text-sage-dark">Saved ✓</span>
        ) : null}
      </div>
      <p className="mt-1 text-xs text-ink-muted">
        Visible to other admins, never to the applicant.
      </p>
      <Textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        rows={4}
        placeholder="Reviewer notes, follow-up calls, decision rationale…"
        className="mt-4"
      />
      <div className="mt-3 flex justify-end">
        <Button size="sm" onClick={onSave} loading={pending}>
          <Save className="h-4 w-4" />
          Save notes
        </Button>
      </div>
    </div>
  );
}

function MeetGreetCard({
  applicationId,
  initialMeets,
  onChange,
}: {
  applicationId: string;
  initialMeets: MeetGreet[];
  onChange: (m: MeetGreet[]) => void;
}) {
  const [meets, setMeets] = React.useState(initialMeets);
  const [adding, setAdding] = React.useState(false);
  const [pending, startTransition] = React.useTransition();
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    onChange(meets);
  }, [meets, onChange]);

  const onSchedule = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const form = e.currentTarget;
    setError(null);
    startTransition(async () => {
      const result = await scheduleMeetGreet(applicationId, {
        scheduledAt: String(fd.get("scheduledAt") ?? ""),
        mode: fd.get("mode") as MeetGreetMode,
        location: String(fd.get("location") ?? ""),
        videoUrl: String(fd.get("videoUrl") ?? ""),
        notes: String(fd.get("notes") ?? ""),
      });
      if (!result.ok) {
        setError(result.error ?? "Could not schedule");
        return;
      }
      const newMeet: MeetGreet = {
        id: `tmp-${Date.now()}`,
        scheduledAt: new Date(String(fd.get("scheduledAt"))),
        mode: fd.get("mode") as MeetGreetMode,
        location: String(fd.get("location") ?? "") || null,
        videoUrl: String(fd.get("videoUrl") ?? "") || null,
        status: "SCHEDULED",
        notes: String(fd.get("notes") ?? "") || null,
      };
      setMeets((m) => [...m, newMeet]);
      form.reset();
      setAdding(false);
    });
  };

  const onUpdateStatus = (id: string, status: MeetGreetStatus) => {
    startTransition(async () => {
      const result = await updateMeetGreetStatus(id, status);
      if (result.ok) {
        setMeets((m) =>
          m.map((x) => (x.id === id ? { ...x, status } : x)),
        );
      }
    });
  };

  return (
    <div className="rounded-3xl border border-ink/10 bg-cream-50 p-6">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg tracking-tight">
          Meet-and-greets
        </h3>
        <Button
          size="sm"
          variant="outline"
          onClick={() => setAdding((s) => !s)}
        >
          <CalendarPlus className="h-4 w-4" />
          {adding ? "Cancel" : "Schedule new"}
        </Button>
      </div>

      {adding ? (
        <form
          onSubmit={onSchedule}
          className="mt-5 grid gap-4 rounded-2xl bg-cream-100/50 p-4"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="scheduledAt" required>
                When
              </Label>
              <Input
                id="scheduledAt"
                name="scheduledAt"
                type="datetime-local"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="mode">Mode</Label>
              <Select id="mode" name="mode" defaultValue="IN_PERSON">
                <option value="IN_PERSON">In person</option>
                <option value="VIDEO">Video</option>
              </Select>
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              name="location"
              placeholder="AdoptSphere HQ, foster home, etc."
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="videoUrl">Video link (if video)</Label>
            <Input
              id="videoUrl"
              name="videoUrl"
              placeholder="https://meet.google.com/…"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" name="notes" rows={2} />
          </div>
          {error ? (
            <p className="text-sm text-red-600" role="alert">
              {error}
            </p>
          ) : null}
          <div className="flex justify-end">
            <Button type="submit" size="sm" loading={pending}>
              Schedule
            </Button>
          </div>
        </form>
      ) : null}

      <ul className="mt-5 flex flex-col divide-y divide-ink/10">
        {meets.length === 0 ? (
          <li className="py-4 text-center text-sm text-ink-muted">
            None scheduled.
          </li>
        ) : null}
        {meets.map((m) => (
          <li
            key={m.id}
            className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <div className="flex items-center gap-2">
                {m.mode === "VIDEO" ? (
                  <Video className="h-4 w-4 text-ink-muted" aria-hidden />
                ) : null}
                <p className="font-display text-base tracking-tight">
                  {new Intl.DateTimeFormat("en-US", {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  }).format(new Date(m.scheduledAt))}
                </p>
                <Badge
                  variant={
                    m.status === "COMPLETED"
                      ? "sage"
                      : m.status === "CANCELED" || m.status === "NO_SHOW"
                        ? "muted"
                        : "warning"
                  }
                >
                  {m.status.toLowerCase().replace("_", " ")}
                </Badge>
              </div>
              {m.location ? (
                <p className="text-xs text-ink-muted">{m.location}</p>
              ) : null}
              {m.videoUrl ? (
                <a
                  href={m.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-ink underline-offset-4 hover:underline"
                >
                  {m.videoUrl}
                </a>
              ) : null}
              {m.notes ? (
                <p className="mt-1 text-xs text-ink-muted">{m.notes}</p>
              ) : null}
            </div>
            {m.status === "SCHEDULED" ? (
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onUpdateStatus(m.id, "COMPLETED")}
                  disabled={pending}
                >
                  Mark complete
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => onUpdateStatus(m.id, "CANCELED")}
                  disabled={pending}
                >
                  Cancel
                </Button>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

function CompleteAdoptionCard({
  applicationId,
  petAdoptionFeeCents,
  completed,
}: {
  applicationId: string;
  petAdoptionFeeCents: number;
  completed: boolean;
}) {
  const [signedName, setSignedName] = React.useState("");
  const [feeCents, setFeeCents] = React.useState(petAdoptionFeeCents);
  const [pending, startTransition] = React.useTransition();
  const [error, setError] = React.useState<string | null>(null);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await completeAdoption(applicationId, {
        signedName,
        feeCents,
      });
      if (result && !result.ok) {
        setError(result.error ?? "Could not finalize");
      }
    });
  };

  return (
    <form
      onSubmit={onSubmit}
      className={cn(
        "rounded-3xl p-6",
        completed
          ? "border border-sage-dark/30 bg-sage/15"
          : "border border-terracotta/30 bg-terracotta/10",
      )}
    >
      <h3 className="font-display text-lg tracking-tight">
        {completed ? "Adoption complete" : "Finalize adoption"}
      </h3>
      <p
        className={cn(
          "mt-1 text-sm",
          completed ? "text-sage-dark" : "text-terracotta-dark",
        )}
      >
        {completed
          ? "The contract is on file and the dog is marked adopted."
          : "Marks the dog as adopted, archives other applications for this dog, and records the contract."}
      </p>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="signedName" required>
            Adopter signed name
          </Label>
          <Input
            id="signedName"
            value={signedName}
            onChange={(e) => setSignedName(e.target.value)}
            placeholder="As they will sign"
            required
            disabled={completed}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="feeCents">Fee paid (cents)</Label>
          <Input
            id="feeCents"
            type="number"
            value={feeCents}
            onChange={(e) => setFeeCents(Number(e.target.value))}
            disabled={completed}
          />
          <p className="text-xs text-ink-muted">
            Equals {formatCurrency(feeCents)}
          </p>
        </div>
      </div>
      {error ? (
        <p className="mt-3 text-sm text-red-600" role="alert">
          {error}
        </p>
      ) : null}
      {!completed ? (
        <div className="mt-5 flex justify-end">
          <Button type="submit" variant="terracotta" loading={pending}>
            Mark adopted & generate contract
          </Button>
        </div>
      ) : null}
    </form>
  );
}
