import type { Metadata } from "next";
import {
  Camera,
  Footprints,
  HandHeart,
  Truck,
  Users,
} from "lucide-react";
import { PageHero } from "@/components/marketing/page-hero";
import { VolunteerForm } from "@/app/volunteer/volunteer-form";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Volunteer",
  description:
    "Walking, transport, photography, events, admin. Two hours or twenty.",
};

export const dynamic = "force-dynamic";

const ROLES = [
  {
    icon: Footprints,
    title: "Dog walking",
    body: "Daily and weekend slots. The dogs love it; you'll love it more.",
  },
  {
    icon: Truck,
    title: "Transport",
    body: "Shuttle dogs to vet appointments, foster homes, and adoption events.",
  },
  {
    icon: Camera,
    title: "Photography",
    body: "Good photos help dogs get adopted faster. Bring your camera.",
  },
  {
    icon: HandHeart,
    title: "Events",
    body: "Adoption fairs, fundraisers, vaccination drives — extra hands welcome.",
  },
];

export default async function VolunteerPage() {
  const session = await getSession();
  return (
    <main className="grain flex-1">
      <PageHero
        eyebrow="Volunteer"
        title="Two hours,"
        accent="real impact."
        description="Whether you have a regular slot or a single Saturday, we've got something useful for you to do."
      />

      <section className="container py-14 md:py-20">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <div className="flex flex-col gap-6">
            <ul className="grid gap-4">
              {ROLES.map((r) => (
                <li
                  key={r.title}
                  className="flex items-start gap-4 rounded-3xl border border-ink/10 bg-cream-50 p-5"
                >
                  <span className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-full bg-cream-200 text-ink">
                    <r.icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-display text-xl tracking-tight">
                      {r.title}
                    </p>
                    <p className="mt-1 text-sm text-ink-muted">{r.body}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="rounded-3xl border border-ink/10 bg-cream-50 p-6 text-sm text-ink-muted">
              <p className="font-display text-base tracking-tight text-ink">
                Orientation is required.
              </p>
              <p className="mt-2">
                After you apply, we&apos;ll invite you to a 45-minute online
                orientation. After that, scheduling is yours.
              </p>
            </div>
          </div>

          <div className="rounded-[2rem] border border-ink/10 bg-cream-50 p-7 md:p-10">
            <h2 className="font-display text-3xl tracking-tight md:text-4xl">
              Sign up
            </h2>
            <p className="mt-2 text-sm text-ink-muted">
              We&apos;ll email you within a few days about orientation.
            </p>
            <div className="mt-8">
              <VolunteerForm
                defaults={
                  session
                    ? {
                        email: session.email,
                        name: session.name ?? undefined,
                      }
                    : undefined
                }
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
