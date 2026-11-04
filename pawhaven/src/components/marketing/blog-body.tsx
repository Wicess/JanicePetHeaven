import Image from "next/image";
import Link from "next/link";
import { db } from "@/lib/db";
import { MarkdownContent } from "@/components/marketing/markdown-content";
import { PetCard } from "@/components/marketing/pet-card";
import { BREED_PROGRAMS } from "@/lib/breed-programs";
import { blogImage } from "@/lib/blog-images";
import { petPhotoAlt } from "@/lib/photo-alt";

/**
 * A blog post body: Markdown plus two directives, each on a line of its own.
 *
 *   [[puppies breed="Cavapoo" look="Toy"]]
 *     The puppies of that breed available right now, optionally narrowed by
 *     words from their listing (colour, coat, size, generation). Posts are
 *     written once and never re-read, so a post never names a puppy in its
 *     text — it would be a false claim the day that puppy sold. The block is
 *     filled at request time instead, and falls back to the breed hub.
 *
 *   [[image n="1" alt="…" caption="…"]]
 *     public/images/blog/<slug>/<n>.(webp|jpg|png). Rendered only once the
 *     file exists (see lib/blog-images.ts, `npm run blog:images`), so a post
 *     can go live before its pictures without a broken image.
 */
const DIRECTIVE = /^\[\[(puppies|image)((?:\s+[a-z]+="[^"]*")*)\s*\]\]$/;

function attrs(raw: string): Record<string, string> {
  return Object.fromEntries(
    [...raw.matchAll(/([a-z]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]),
  );
}

type Block =
  | { kind: "md"; text: string }
  | { kind: "puppies"; a: Record<string, string> }
  | { kind: "image"; a: Record<string, string> };

function parse(source: string): Block[] {
  const blocks: Block[] = [];
  let buf: string[] = [];
  const flush = () => {
    const text = buf.join("\n").trim();
    if (text) blocks.push({ kind: "md", text });
    buf = [];
  };
  for (const line of source.split("\n")) {
    const m = line.trim().match(DIRECTIVE);
    if (m) {
      flush();
      blocks.push({ kind: m[1] === "image" ? "image" : "puppies", a: attrs(m[2] ?? "") });
    } else buf.push(line);
  }
  flush();
  return blocks;
}

export function BlogBody({ slug, source }: { slug: string; source: string }) {
  const blocks = parse(source);
  return (
    <>
      {blocks.map((b, i) => {
        if (b.kind === "puppies") return <LivePuppies key={i} breed={b.a.breed} look={b.a.look} />;
        if (b.kind === "image") return <BlogImage key={i} slug={slug} {...b.a} />;
        // Only the first Markdown block is a direct child, so the page's
        // drop-cap rule styles the opening paragraph and no other.
        return i === 0 ? (
          <MarkdownContent key={i} source={b.text} />
        ) : (
          <section key={i} className="mt-5">
            <MarkdownContent source={b.text} />
          </section>
        );
      })}
    </>
  );
}

function BlogImage({ slug, n, alt, caption }: { slug: string; n?: string; alt?: string; caption?: string }) {
  const src = n ? blogImage(slug, n) : null;
  if (!src) return null;
  return (
    <figure className="my-8">
      <div className="relative aspect-[3/2] overflow-hidden rounded-2xl border border-ink/10 bg-cream-200">
        <Image src={src} alt={alt ?? ""} fill sizes="(max-width: 1024px) 100vw, 720px" className="object-cover" />
      </div>
      <figcaption className="mt-3 text-sm text-ink-soft">
        {caption ? `${caption} ` : ""}
        {/* AI-made pictures are labelled so no reader mistakes one for a puppy we are selling. */}
        <span className="text-xs uppercase tracking-wider opacity-70">Illustration</span>
      </figcaption>
    </figure>
  );
}

async function LivePuppies({ breed, look }: { breed?: string; look?: string }) {
  const program = BREED_PROGRAMS.find((p) => p.breed === breed);
  if (!program) return null;

  const pets = await db.pet.findMany({
    where: { breedPrimary: program.breed, status: "AVAILABLE" },
    include: { media: { orderBy: { sortOrder: "asc" } } },
    orderBy: { createdAt: "desc" },
    take: 40,
  });
  // Every word of `look` must appear in the listing's own colour line.
  const words = (look ?? "").toLowerCase().split(/\s+/).filter(Boolean);
  const matching = words.length
    ? pets.filter((p) => words.every((w) => (p.color ?? "").toLowerCase().includes(w)))
    : pets;
  const shown = (matching.length ? matching : pets).slice(0, 3);
  const exact = matching.length > 0;
  const label = exact && look ? `${look} ${program.breed}` : program.breed;

  return (
    <aside className="my-10 rounded-2xl border border-ink/10 bg-cream-50 p-5 md:p-7">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-ink-soft">Available now</p>
      <h3 className="mt-2 font-display text-2xl tracking-tight">
        {shown.length ? `${label} puppies you can meet this week` : `${program.breed} puppies`}
      </h3>
      {shown.length ? (
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((pet) => {
            const photos = pet.media.filter((m) => m.type === "PHOTO");
            const primary = photos.find((m) => m.isPrimary) ?? photos[0];
            return (
              <li key={pet.id}>
                <PetCard
                  pet={{
                    id: pet.id,
                    slug: pet.slug,
                    name: pet.name,
                    breedPrimary: pet.breedPrimary,
                    breedSecondary: pet.breedSecondary,
                    color: pet.color,
                    ageMonths: pet.ageMonths,
                    size: pet.size,
                    isHouseTrained: pet.isHouseTrained,
                    shelterCity: pet.shelterCity,
                    shelterState: pet.shelterState,
                    status: pet.status,
                    primaryPhoto: primary ? { url: primary.url, altText: petPhotoAlt(pet) } : null,
                    videoUrl: pet.media.find((m) => m.type === "VIDEO")?.url ?? null,
                    photoCount: photos.length,
                    isSaved: false,
                  }}
                />
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-3 text-ink-soft">No litters are listed right now; the breed page shows the next ones.</p>
      )}
      <p className="mt-6">
        <Link href={`/breeds/${program.slug}`} className="text-terracotta-dark underline-offset-4 hover:underline">
          See every {program.breed} puppy →
        </Link>
      </p>
    </aside>
  );
}
