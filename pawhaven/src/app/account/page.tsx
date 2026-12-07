import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Calendar,
  Clock,
  Heart,
  LogOut,
  PawPrint,
  ShieldCheck,
} from "lucide-react";
import { db } from "@/lib/db";
import { petPath } from "@/lib/pet-path";
import { getSession } from "@/lib/auth";
import { isAdmin } from "@/lib/admin";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { formatPetAge, formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your account",
  robots: { index: false },
};

const statusBadge: Record<
  string,
  { label: string; variant: "sage" | "warning" | "muted" | "terracotta" }
> = {
  DRAFT: { label: "Draft", variant: "muted" },
  SUBMITTED: { label: "Submitted", variant: "warning" },
  UNDER_REVIEW: { label: "Under review", variant: "warning" },
  APPROVED: { label: "Approved", variant: "sage" },
  DECLINED: { label: "Declined", variant: "muted" },
  ON_HOLD: { label: "On hold", variant: "warning" },
  WITHDRAWN: { label: "Withdrawn", variant: "muted" },
  COMPLETED: { label: "Adopted", variant: "sage" },
};

const orderStatusBadge: Record<
  string,
  { label: string; variant: "sage" | "warning" | "muted" | "terracotta" }
> = {
  PENDING: { label: "Awaiting payment", variant: "warning" },
  PAID: { label: "Paid", variant: "sage" },
  FULFILLED: { label: "Packing", variant: "warning" },
  SHIPPED: { label: "Shipped", variant: "sage" },
  DELIVERED: { label: "Delivered", variant: "sage" },
  CANCELED: { label: "Canceled", variant: "muted" },
  REFUNDED: { label: "Refunded", variant: "muted" },
};

const orderDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

export default async function AccountPage() {
  const session = await getSession();
  if (!session) redirect("/sign-in?redirectTo=/account");

  const [applications, savedPets, meetGreets, orders] = await Promise.all([
    db.application.findMany({
      where: { applicantId: session.id },
      include: {
        pet: {
          include: { media: { where: { isPrimary: true }, take: 1 } },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    db.savedPet.findMany({
      where: { userId: session.id },
      include: {
        pet: {
          include: { media: { where: { isPrimary: true }, take: 1 } },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    db.meetGreet.findMany({
      where: {
        application: { applicantId: session.id },
        scheduledAt: { gte: new Date() },
      },
      include: { application: { include: { pet: true } } },
      orderBy: { scheduledAt: "asc" },
      take: 5,
    }),
    // Orders placed while signed in (userId) OR under this email as a guest —
    // so a guest's first order shows the moment checkout signs them in.
    db.order.findMany({
      where: { OR: [{ userId: session.id }, { email: session.email.toLowerCase() }] },
      include: { items: { select: { quantity: true } } },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
  ]);

  // The two filters can overlap; show each order once.
  const uniqueOrders = Array.from(new Map(orders.map((o) => [o.id, o])).values());

  const displayName =
    session.name ?? session.email.split("@")[0] ?? "friend";

  return (
    <main className="grain flex-1">
      <header className="border-b border-ink/10">
        <div className="container py-12 md:py-16">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="flex items-center gap-5">
              <Avatar
                size="xl"
                name={session.name ?? session.email}
                src={session.image ?? undefined}
              />
              <div>
                <span className="text-xs uppercase tracking-[0.18em] text-ink-muted">
                  Welcome back
                </span>
                <h1 className="mt-2 font-display text-4xl leading-tight tracking-tight md:text-5xl">
                  Hi, <em className="italic text-terracotta">{displayName}</em>
                </h1>
                <p className="mt-1 text-sm text-ink-muted">{session.email}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {isAdmin(session) ? (
                <Link href="/admin">
                  <Button size="sm">
                    <ShieldCheck className="h-4 w-4" />
                    Admin dashboard
                  </Button>
                </Link>
              ) : null}
              <Link href="/sign-out">
                <Button variant="outline" size="sm">
                  <LogOut className="h-4 w-4" />
                  Sign out
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <section className="container py-12 md:py-16">
        <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-4">
          <Stat label="Orders" value={uniqueOrders.length} />
          <Stat label="Applications" value={applications.length} />
          <Stat label="Saved dogs" value={savedPets.length} />
          <Stat label="Upcoming meets" value={meetGreets.length} />
        </div>
      </section>

      {uniqueOrders.length > 0 ? (
        <section className="border-t border-ink/10">
          <div className="container py-14">
            <div className="flex items-end justify-between">
              <h2 className="font-display text-3xl tracking-tight">Your orders</h2>
              <Link
                href="/shop"
                className="text-sm font-medium underline-offset-4 hover:underline"
              >
                Visit shop →
              </Link>
            </div>
            <ul className="mt-8 grid gap-4">
              {uniqueOrders.map((order) => {
                const status =
                  orderStatusBadge[order.status] ?? orderStatusBadge.PENDING;
                const units = order.items.reduce((n, i) => n + i.quantity, 0);
                return (
                  <li
                    key={order.id}
                    className="flex flex-col gap-4 rounded-3xl border border-ink/10 bg-cream-50 p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex flex-1 flex-col gap-1.5">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="font-mono text-base tracking-tight text-ink">
                          {order.number}
                        </h3>
                        <Badge variant={status.variant}>{status.label}</Badge>
                      </div>
                      <p className="text-sm text-ink-muted">
                        {orderDate.format(order.createdAt)} · {units} item
                        {units === 1 ? "" : "s"} ·{" "}
                        <span className="text-ink">
                          {formatCurrency(order.totalCents)}
                        </span>
                      </p>
                    </div>
                    <Link href={`/orders/${order.number}`}>
                      <Button variant="outline" size="sm">
                        View order
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      ) : null}

      {meetGreets.length > 0 ? (
        <section className="border-t border-ink/10 bg-cream-50/60">
          <div className="container py-14">
            <h2 className="font-display text-3xl tracking-tight">
              Upcoming meet-and-greets
            </h2>
            <ul className="mt-8 grid gap-4 md:grid-cols-2">
              {meetGreets.map((mg) => (
                <li
                  key={mg.id}
                  className="flex items-center gap-5 rounded-3xl border border-ink/10 bg-cream-50 p-5"
                >
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-terracotta/15 text-terracotta-dark">
                    <Calendar className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-display text-xl tracking-tight">
                      {mg.application.pet.name}
                    </p>
                    <p className="text-sm text-ink-muted">
                      {new Intl.DateTimeFormat("en-US", {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                      }).format(mg.scheduledAt)}
                      {mg.location ? ` · ${mg.location}` : ""}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section className="border-t border-ink/10">
        <div className="container py-14">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-3xl tracking-tight">
              Your applications
            </h2>
            <Link
              href="/adopt"
              className="text-sm font-medium underline-offset-4 hover:underline"
            >
              Browse dogs →
            </Link>
          </div>

          {applications.length === 0 ? (
            <EmptyApplications />
          ) : (
            <ul className="mt-8 grid gap-4">
              {applications.map((app) => {
                const status =
                  statusBadge[app.status] ?? statusBadge.SUBMITTED;
                const photo = app.pet.media[0];
                return (
                  <li
                    key={app.id}
                    className="flex flex-col gap-4 rounded-3xl border border-ink/10 bg-cream-50 p-4 sm:flex-row sm:items-center sm:gap-5"
                  >
                    <div className="relative aspect-[5/4] w-full flex-shrink-0 overflow-hidden rounded-2xl bg-cream-200 sm:aspect-square sm:w-28">
                      {photo ? (
                        <Image
                          src={photo.url}
                          alt={photo.altText ?? app.pet.name}
                          fill
                          sizes="120px"
                          className="object-cover"
                        />
                      ) : null}
                    </div>
                    <div className="flex flex-1 flex-col gap-2 sm:gap-1">
                      <div className="flex items-center gap-3">
                        <h3 className="font-display text-xl tracking-tight">
                          {app.pet.name}
                        </h3>
                        <Badge variant={status.variant}>{status.label}</Badge>
                      </div>
                      <p className="text-sm text-ink-muted">
                        {[
                          app.pet.breedPrimary,
                          app.pet.breedSecondary,
                        ]
                          .filter(Boolean)
                          .join(" · ") || "Mixed breed"}
                      </p>
                      <p className="text-xs text-ink-muted">
                        Submitted{" "}
                        {app.submittedAt
                          ? new Intl.DateTimeFormat("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            }).format(app.submittedAt)
                          : "—"}
                      </p>
                    </div>
                    <Link href={petPath(app.pet)}>
                      <Button variant="outline" size="sm">
                        View dog
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      <section className="border-t border-ink/10 bg-cream-50/60">
        <div className="container py-14">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-3xl tracking-tight">
              Saved dogs
            </h2>
          </div>

          {savedPets.length === 0 ? (
            <EmptySaved />
          ) : (
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {savedPets.map(({ pet }) => {
                const photo = pet.media[0];
                return (
                  <li key={pet.id}>
                    <Link
                      href={petPath(pet)}
                      className="group block overflow-hidden rounded-3xl border border-ink/10 bg-cream-50"
                    >
                      <div className="relative aspect-[4/5] bg-cream-200">
                        {photo ? (
                          <Image
                            src={photo.url}
                            alt={photo.altText ?? pet.name}
                            fill
                            sizes="(max-width: 768px) 100vw, 25vw"
                            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                          />
                        ) : null}
                      </div>
                      <div className="flex items-center justify-between p-4">
                        <div>
                          <p className="font-display text-lg tracking-tight">
                            {pet.name}
                          </p>
                          <p className="text-xs text-ink-muted">
                            {formatPetAge(pet.ageMonths)}
                          </p>
                        </div>
                        <Heart className="h-4 w-4 fill-terracotta text-terracotta" />
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col gap-2 rounded-3xl border border-ink/10 bg-cream-50 p-6 md:p-8">
      <p className="text-xs uppercase tracking-[0.16em] text-ink-muted">
        {label}
      </p>
      <p className="font-display text-5xl tracking-tight">{value}</p>
    </div>
  );
}

function EmptyApplications() {
  return (
    <div className="mt-8 rounded-3xl border border-dashed border-ink/15 bg-cream-50 p-10 text-center">
      <Clock className="mx-auto h-6 w-6 text-ink-muted" />
      <p className="mt-4 font-display text-2xl tracking-tight">
        No applications yet.
      </p>
      <p className="mt-2 text-sm text-ink-muted">
        When you apply for a dog, you&apos;ll see it here with status updates.
      </p>
      <Link href="/adopt" className="mt-5 inline-block">
        <Button>Find a dog</Button>
      </Link>
    </div>
  );
}

function EmptySaved() {
  return (
    <div className="mt-8 rounded-3xl border border-dashed border-ink/15 bg-cream-50 p-10 text-center">
      <PawPrint className="mx-auto h-6 w-6 text-ink-muted" />
      <p className="mt-4 font-display text-2xl tracking-tight">
        No saved dogs yet.
      </p>
      <p className="mt-2 text-sm text-ink-muted">
        Tap the heart on a dog you&apos;re interested in to save them here.
      </p>
    </div>
  );
}
