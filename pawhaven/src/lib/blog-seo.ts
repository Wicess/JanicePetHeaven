import { fitSentences } from "@/lib/puppy-look";

/**
 * Search titles and descriptions for blog posts.
 *
 * A post's headline is written for the page, and its excerpt for the blog
 * index; both run long ("French Bulldogs in Florida, Texas and Arizona:
 * Keeping a Frenchie Safe in the Heat" is 82 characters). Google shows about
 * 60 characters of a title and 155-160 of a description and cuts the rest,
 * so each post gets its own search wording here: the phrase buyers type,
 * first, and a description that says what the post actually covers. No brand
 * name: nobody searches for it yet.
 *
 * Posts written later in admin, with no entry here, fall back to a fitted
 * version of their own title and excerpt (see blogMeta).
 */
const META: Record<string, { title: string; description: string }> = {
  "best-dog-for-first-time-owners": {
    title: "Best First Dog: Cavapoo, Mini Poodle or French Bulldog?",
    description:
      "Why most first-time owners do best with a Cavapoo or Miniature Poodle, when a French Bulldog is the right first dog, and 5 things new owners underestimate.",
  },
  "best-small-dog-for-seniors": {
    title: "Best Small Dog for Seniors and Retirees: Breed by Breed",
    description:
      "Cavapoo, Toy or Miniature Poodle, or French Bulldog in later life? Lifting, walking, grooming and lifespan compared, and what research says on loneliness.",
  },
  "buying-a-puppy-from-another-state": {
    title: "Buying a Puppy From Another State: Week-by-Week Guide",
    description:
      "From first enquiry to handover: video calls, paperwork, deposits, road delivery or a flight nanny, and the checks that keep a long-distance purchase safe.",
  },
  "charlotte-nc-puppy-pickup-or-delivery": {
    title: "Puppy Pickup Near Charlotte, NC vs Home Delivery",
    description:
      "We're in Waxhaw, 30 minutes from Charlotte. How visiting, meeting the parents and collecting in person compares with home delivery, and planning the drive.",
  },
  "french-bulldog-vs-cavapoo-vs-miniature-poodle": {
    title: "French Bulldog vs Cavapoo vs Mini Poodle: Side by Side",
    description:
      "How a French Bulldog, Cavapoo and Miniature Poodle compare on shedding, heat, exercise, grooming, cost of care and lifespan, from breeders of all three.",
  },
  "french-bulldogs-in-hot-states": {
    title: "French Bulldogs in Hot Weather: Florida, Texas & Arizona",
    description:
      "Frenchies have about six times the heatstroke risk of Labradors. How to choose, walk, cool and travel with one in a hot state, and the warning signs to know.",
  },
  "getting-a-puppy-for-christmas": {
    title: "Getting a Puppy for Christmas: How to Do It Right",
    description:
      "Is a Christmas puppy a bad idea? Gift puppies stay with their families as often as any other. What matters is timing, the first week and avoiding scams.",
  },
  "male-or-female-puppy": {
    title: "Male or Female Puppy? Frenchie, Cavapoo & Poodle Differences",
    description:
      "Male and female small-breed puppies differ less than most people think. What changes in size, temperament, training, heat cycles and life with another dog.",
  },
  "mini-vs-toy-cavapoo": {
    title: "Mini vs Toy Cavapoo: Size, Weight & Which to Choose",
    description:
      "A Toy Cavapoo grows to about 8-14 lb, a Mini to 13-25 lb. What size changes for children, stairs, travel, grooming and price, and how to predict adult size.",
  },
  "how-to-choose-a-puppy-from-a-litter": {
    title: "How to Choose a Puppy From a Litter: Temperament & Health",
    description:
      "Choosing a puppy from a litter: how to read temperament, what a healthy 8-week-old looks like, breed checks for Frenchies, Cavapoos and Poodles.",
  },
  "best-small-dog-for-families-with-kids": {
    title: "Best Small Dog for Kids: Frenchie, Cavapoo or Poodle?",
    description:
      "French Bulldog, Cavapoo or Poodle with young kids? An honest comparison by children's ages, why toy dogs are risky with toddlers, and house rules.",
  },
  "puppy-first-week-home": {
    title: "Puppy's First Week Home: A Day-by-Day Plan for Small Breeds",
    description:
      "A practical plan for a new puppy's first seven days: the first night, toilet schedule, crate, vet visit, handling and first outings, for small-breed puppies.",
  },
};

const TITLE_MAX = 60;
const DESC_MAX = 158;

/** The longest whole-word version of a title that fits, preferring the part before a colon. */
function fitPostTitle(title: string): string {
  if (title.length <= TITLE_MAX) return title;
  const head = title.split(":")[0].trim();
  if (head.length >= 20 && head.length <= TITLE_MAX) return head;
  return title.slice(0, title.lastIndexOf(" ", TITLE_MAX)).replace(/[\s:,–-]+$/, "");
}

export function blogMeta(post: { slug: string; title: string; excerpt: string | null }) {
  const own = META[post.slug];
  if (own) return own;
  const sentences = (post.excerpt ?? "").split(/(?<=[.!?])\s+/);
  return {
    title: fitPostTitle(post.title),
    description: post.excerpt ? fitSentences(sentences, DESC_MAX) : undefined,
  };
}

/** Category pages: the topic as searched, then what the posts in it cover. */
const CATEGORY_META: Record<string, { title: string; description: string }> = {
  "buying-a-puppy": {
    title: "Buying a Puppy Safely: Deposits, Delivery & Scam Checks",
    description:
      "How buying a puppy from a breeder works: video calls, deposits, delivery from another state, collecting in person, and a Christmas puppy done right.",
  },
  "choosing-a-breed": {
    title: "Choosing a Small Dog Breed: Frenchie vs Cavapoo vs Poodle",
    description:
      "French Bulldog, Cavapoo or Miniature Poodle? Honest comparisons on size, sex, shedding, first-time owners and seniors, from breeders of all three.",
  },
  "puppy-care": {
    title: "Puppy Care for Small Breeds: First Week & Hot Weather",
    description:
      "Caring for a small-breed puppy: a day-by-day plan for the first week home, and how to keep a French Bulldog safe and cool in hot weather.",
  },
};

export function blogCategoryMeta(cat: { slug: string; name: string; description: string | null }) {
  return (
    CATEGORY_META[cat.slug] ?? {
      title: `${cat.name}: French Bulldog, Cavapoo & Poodle Articles`.slice(0, TITLE_MAX),
      description: cat.description ?? `${cat.name}: articles for French Bulldog, Cavapoo and Poodle owners.`,
    }
  );
}
