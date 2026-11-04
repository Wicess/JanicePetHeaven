import type { Metadata } from "next";
import { KENNEL } from "@/lib/kennel";
import { PageHero } from "@/components/marketing/page-hero";
import { Avatar } from "@/components/ui/avatar";

export const metadata: Metadata = {
  title: `Meet the ${KENNEL.name} Breeders: Frenchies, Cavapoos & Poodles`,
  description:
    "The people who raise, test and deliver our French Bulldog, Cavapoo and Poodle puppies.",
  alternates: { canonical: "/team" },
  // Kept out of the index until it lists the real people who raise the
  // puppies. Named staff (a vet above all) are trust signals search and AI
  // engines weigh heavily, and the roster here came from the rescue-era
  // template — publishing it as fact would be a liability, not a signal.
  robots: { index: false, follow: true },
};

const TEAM = [
  {
    name: "Marisol Vega",
    role: "Founder & adoption director",
    bio: "Started PetBuddyHub in her living room in 2021. Believes a phone call beats a 14-page application.",
  },
  {
    name: "Dr. Theo Carter",
    role: "Lead veterinarian",
    bio: "Splits time between our Austin clinic and a small practice in San Marcos. Soft for senior dogs.",
  },
  {
    name: "Priya Patel",
    role: "Foster coordinator",
    bio: "Onboards every foster, matches dogs to homes, and answers texts at hours nobody should be working.",
  },
  {
    name: "Marcus Lee",
    role: "Operations & logistics",
    bio: "Runs intake and transport. Spreadsheet enthusiast — but in the good way.",
  },
  {
    name: "Jess Romero",
    role: "Communications",
    bio: "Writes most of what you read here. Photographs the dogs that don't sit still.",
  },
  {
    name: "Sam Okafor",
    role: "Volunteer lead",
    bio: "Trains volunteers, schedules walks, and somehow remembers everyone's name.",
  },
];

export default function TeamPage() {
  return (
    <main className="grain flex-1">
      <PageHero
        eyebrow="Meet the team"
        title="Six humans, a lot of"
        accent="dogs."
        description="We're small on purpose. Every member of the team has hands-on contact with the dogs in our care."
        align="center"
      />

      <section className="container py-10 md:py-14">
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {TEAM.map((m) => (
            <li
              key={m.name}
              className="flex flex-col gap-4 rounded-3xl border border-ink/10 bg-cream-50 p-7"
            >
              <Avatar size="xl" name={m.name} />
              <div>
                <h2 className="font-display text-2xl tracking-tight">
                  {m.name}
                </h2>
                <p className="text-xs uppercase tracking-[0.16em] text-ink-muted">
                  {m.role}
                </p>
              </div>
              <p className="text-ink-muted">{m.bio}</p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
