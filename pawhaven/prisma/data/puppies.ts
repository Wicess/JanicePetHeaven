/**
 * Puppy catalogue — 10 puppies for each of our four breed programs.
 *
 * MEDIA NOTE
 * ----------
 * Every photo and video URL below comes from Pexels, which licenses its
 * library free for commercial use with no attribution required. They are
 * placeholders so the site looks finished in development — swap them for
 * your own photography before you take real reservations. Publishing stock
 * images of dogs you do not own is the exact signal buyers are told to check
 * for with a reverse image search, so this matters more here than on a
 * typical site.
 *
 * To self-host instead of hotlinking, run `npm run media:download`, which
 * pulls every URL in this file into /public/pets/ and rewrites the paths.
 */

import {
  BREED_PROGRAMS as ACTIVE_PROGRAMS_META,
  RETIRED_BREED_PROGRAMS,
  type BreedProgramMeta,
} from "../../src/lib/breed-programs";

export type PuppySeed = {
  name: string;
  sex: "MALE" | "FEMALE";
  color: string;
  ageMonths: number;
  weightLbs: string;
  priceCents: number;
  status: "AVAILABLE" | "PENDING" | "ADOPTED";
  bio: string;
  temperament: string;
};

/**
 * Media pools and the puppy roster for one breed. Breed-level copy (labels,
 * taglines, reality checks, health tests) lives in src/lib/breed-programs.ts
 * so the app and the seed cannot drift apart — this file only adds the things
 * the website does not need at runtime.
 */
export type BreedProgram = BreedProgramMeta & {
  photos: string[];
  videos: string[];
  puppies: PuppySeed[];
};

const BREED_PROGRAMS_META = [...ACTIVE_PROGRAMS_META, ...RETIRED_BREED_PROGRAMS];

/** Pulls the shared breed metadata in by slug so it is never restated here. */
function withMeta(
  slug: string,
  media: { photos: string[]; videos: string[]; puppies: PuppySeed[] },
): BreedProgram {
  const meta = BREED_PROGRAMS_META.find((b) => b.slug === slug);
  if (!meta) throw new Error(`No breed program metadata for slug "${slug}"`);
  return { ...meta, ...media };
}

/** Pexels serves resized derivatives from a query string. */
const photo = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1600`;

export const BREED_PROGRAMS: BreedProgram[] = [
  // ===========================================================
  // 1. French Bulldog — AKC #1 breed, four years running
  // ===========================================================
  withMeta("french-bulldog", {
    photos: [
      photo(33163397), photo(33163402), photo(4587965), photo(33163392),
      photo(23427638), photo(27017110), photo(14361162), photo(10497109),
      photo(3096968), photo(10497114), photo(4587998), photo(34239657),
      photo(10496118), photo(37909292), photo(4007807), photo(3976262),
      photo(776078), photo(6620502), photo(2171177), photo(33163389),
      photo(12499211), photo(18566414), photo(33368217), photo(16589528),
      photo(8491281), photo(37154146), photo(32104920), photo(6929377),
      photo(16332812), photo(16332813), photo(34620116), photo(16592286),
      photo(16465630), photo(6562101), photo(34524766), photo(27024363),
      photo(36831228), photo(34239825), photo(30243769), photo(35692179),
      photo(28543178), photo(36980025),
    ],
    videos: [
      "https://videos.pexels.com/video-files/14363703/14363703-hd_1080_1920_30fps.mp4",
      "https://videos.pexels.com/video-files/31422543/13404217_1080_1920_30fps.mp4",
      "https://videos.pexels.com/video-files/32320877/13786115_1920_1080_100fps.mp4",
      "https://videos.pexels.com/video-files/4838318/4838318-hd_1080_1920_24fps.mp4",
      "https://videos.pexels.com/video-files/8626901/8626901-uhd_4096_2160_25fps.mp4",
      "https://videos.pexels.com/video-files/8626911/8626911-uhd_2160_4096_25fps.mp4",
      "https://videos.pexels.com/video-files/8626912/8626912-uhd_4096_2160_25fps.mp4",
      "https://videos.pexels.com/video-files/8626904/8626904-uhd_2160_4096_25fps.mp4",
      "https://videos.pexels.com/video-files/5384799/5384799-hd_1920_1080_25fps.mp4",
      "https://videos.pexels.com/video-files/5384801/5384801-uhd_2160_3840_25fps.mp4",
    ],
    puppies: [
      {
        name: "Nova", sex: "FEMALE", color: "Blue fawn", ageMonths: 3,
        weightLbs: "8.4", priceCents: 340000, status: "AVAILABLE",
        bio: "Nova is the one who works out how the baby gate opens and then waits to be congratulated. She settles fast, sleeps through the night already, and follows whoever is cooking.",
        temperament: "Confident, food-motivated, recovers quickly from surprises.",
      },
      {
        name: "Otis", sex: "MALE", color: "Brindle", ageMonths: 3,
        weightLbs: "9.1", priceCents: 320000, status: "AVAILABLE",
        bio: "Otis is the loud one. He announces the postman, the kettle and his own reflection, then falls asleep mid-sentence. Best suited to a home that finds that funny rather than tiring.",
        temperament: "Vocal, affectionate, needs a firm bedtime routine.",
      },
      {
        name: "Wren", sex: "FEMALE", color: "Cream", ageMonths: 3,
        weightLbs: "7.8", priceCents: 360000, status: "PENDING",
        bio: "Wren watches everything for a full minute before joining in. She is the easiest of the litter on a lead and the hardest to get out of bed.",
        temperament: "Observant, gentle, slow to startle.",
      },
      {
        name: "Bo", sex: "MALE", color: "Blue fawn", ageMonths: 3,
        weightLbs: "9.6", priceCents: 340000, status: "AVAILABLE",
        bio: "Bo has never met a lap he did not consider his. He is the most tolerant of handling, which makes him a good fit for a house with careful children.",
        temperament: "Placid, tactile, unbothered by noise.",
      },
      {
        name: "Juniper", sex: "FEMALE", color: "Merle", ageMonths: 2,
        weightLbs: "6.2", priceCents: 390000, status: "AVAILABLE",
        bio: "Juniper is from our younger litter and will be ready in November. She is already the most inventive problem-solver of the group.",
        temperament: "Busy, curious, will need puzzle feeders.",
      },
      {
        name: "Pim", sex: "MALE", color: "Fawn", ageMonths: 3,
        weightLbs: "8.9", priceCents: 320000, status: "AVAILABLE",
        bio: "Pim is the quiet middle child — no drama, no chewing, no opinions about the vacuum. He would suit a first-time Frenchie home.",
        temperament: "Even-tempered, low-reactivity, easy to settle.",
      },
      {
        name: "Olive", sex: "FEMALE", color: "Brindle & white", ageMonths: 3,
        weightLbs: "8.0", priceCents: 350000, status: "AVAILABLE",
        bio: "Olive plays hardest and sleeps deepest. She has the best nares of her litter and the worst manners at dinner.",
        temperament: "Playful, resilient, needs structured meal times.",
      },
      {
        name: "Bruno", sex: "MALE", color: "Black brindle", ageMonths: 4,
        weightLbs: "11.2", priceCents: 330000, status: "ADOPTED",
        bio: "Bruno went home to a family in Charlotte in July. His page stays up because we keep every placement on record.",
        temperament: "Steady, sociable, good with other dogs.",
      },
      {
        name: "Maeve", sex: "FEMALE", color: "Lilac", ageMonths: 2,
        weightLbs: "5.9", priceCents: 395000, status: "AVAILABLE",
        bio: "Maeve is small even for the breed and will stay under 20 lb. She is deliberate about everything and dislikes being rushed.",
        temperament: "Reserved at first, deeply attached once settled.",
      },
      {
        name: "Tito", sex: "MALE", color: "Fawn & white", ageMonths: 3,
        weightLbs: "9.3", priceCents: 325000, status: "AVAILABLE",
        bio: "Tito is the litter's diplomat. He breaks up squabbles, shares toys, and has never once resource-guarded anything.",
        temperament: "Social, generous, excellent with other dogs.",
      },
    ],
  }),

  // ===========================================================
  // 2. Labrador Retriever — AKC #2
  // ===========================================================
  withMeta("labrador-retriever", {
    photos: [
      photo(16234669), photo(15005237), photo(32349608), photo(35942005),
      photo(15005232), photo(5867221), photo(20449893), photo(15005205),
      photo(13678434), photo(15005209), photo(30082404), photo(19354657),
      photo(13678433), photo(15005235), photo(29136873), photo(11739471),
      photo(36678949), photo(15005236), photo(36895825), photo(36666150),
      photo(32349607), photo(14780542), photo(13678438), photo(18618491),
    ],
    videos: [
      "https://videos.pexels.com/video-files/17029747/17029747-hd_1080_1920_24fps.mp4",
      "https://videos.pexels.com/video-files/17029768/17029768-hd_1080_1920_24fps.mp4",
      "https://videos.pexels.com/video-files/5540248/5540248-hd_1920_1080_25fps.mp4",
      "https://videos.pexels.com/video-files/16436877/16436877-hd_1920_1080_24fps.mp4",
      "https://videos.pexels.com/video-files/32447608/13838429_2160_3840_30fps.mp4",
      "https://videos.pexels.com/video-files/17662319/17662319-hd_1080_1920_25fps.mp4",
      "https://videos.pexels.com/video-files/31147384/13308604_2160_3840_24fps.mp4",
      "https://videos.pexels.com/video-files/7197982/7197982-hd_1080_1920_25fps.mp4",
      "https://videos.pexels.com/video-files/31546556/13444732_2160_3840_30fps.mp4",
      "https://videos.pexels.com/video-files/7199279/7199279-hd_1080_1920_25fps.mp4",
    ],
    puppies: [
      {
        name: "Duke", sex: "MALE", color: "Yellow", ageMonths: 3,
        weightLbs: "24.0", priceCents: 250000, status: "AVAILABLE",
        bio: "Duke retrieves things nobody threw. Socks, shoes, a whole loaf of bread once. He is biddable and desperate to be told he did well.",
        temperament: "Eager, soft-mouthed, highly trainable.",
      },
      {
        name: "Mabel", sex: "FEMALE", color: "Black", ageMonths: 3,
        weightLbs: "21.5", priceCents: 260000, status: "AVAILABLE",
        bio: "Mabel is the thinker of the litter. She works out the problem before touching it, which makes her slower to start and faster to finish.",
        temperament: "Methodical, calm, excellent focus for her age.",
      },
      {
        name: "Rowan", sex: "MALE", color: "Chocolate", ageMonths: 3,
        weightLbs: "25.2", priceCents: 270000, status: "PENDING",
        bio: "Rowan is the biggest and the softest. He flops onto his side to be greeted and has no idea how large he is going to get.",
        temperament: "Gentle, exuberant, needs early lead work.",
      },
      {
        name: "Pepper", sex: "FEMALE", color: "Black", ageMonths: 2,
        weightLbs: "17.8", priceCents: 250000, status: "AVAILABLE",
        bio: "Pepper is water-mad already — puddles, the dog bowl, the hose. A house with a lake or a bath they do not mind sharing would suit her.",
        temperament: "Bold, water-driven, recovers instantly from setbacks.",
      },
      {
        name: "Gus", sex: "MALE", color: "Yellow", ageMonths: 4,
        weightLbs: "31.0", priceCents: 240000, status: "AVAILABLE",
        bio: "Gus is a month older than the rest and it shows — he already sits, waits and walks without pulling. Ready to go home immediately.",
        temperament: "Steady, well-started, sleeps through the night.",
      },
      {
        name: "Hazel", sex: "FEMALE", color: "Fox red", ageMonths: 3,
        weightLbs: "22.4", priceCents: 275000, status: "AVAILABLE",
        bio: "Hazel is our only fox red this year. She is the most sensitive of the litter and does badly with raised voices.",
        temperament: "Sensitive, affectionate, needs positive-only handling.",
      },
      {
        name: "Tucker", sex: "MALE", color: "Chocolate", ageMonths: 3,
        weightLbs: "26.1", priceCents: 265000, status: "AVAILABLE",
        bio: "Tucker never stops. He would suit a runner, a hiker, or a household that has been told twice that they want an easy dog and did not listen.",
        temperament: "Very high energy, needs a job and a plan.",
      },
      {
        name: "Delta", sex: "FEMALE", color: "Yellow", ageMonths: 3,
        weightLbs: "20.9", priceCents: 255000, status: "ADOPTED",
        bio: "Delta went to a family in Raleigh in June. She now has two children and a paddling pool of her own.",
        temperament: "Patient, tolerant, unflappable around noise.",
      },
      {
        name: "Moss", sex: "MALE", color: "Black", ageMonths: 2,
        weightLbs: "18.3", priceCents: 245000, status: "AVAILABLE",
        bio: "Moss is quietly confident. He was the first to leave the whelping box and the last to make a fuss about anything.",
        temperament: "Independent, resilient, low separation anxiety.",
      },
      {
        name: "Birdie", sex: "FEMALE", color: "Yellow", ageMonths: 3,
        weightLbs: "21.0", priceCents: 260000, status: "AVAILABLE",
        bio: "Birdie is the one we would keep. Perfect structure, sound temperament, and an alarming talent for opening cupboards.",
        temperament: "Bright, busy, benefits from scent work.",
      },
    ],
  }),

  // ===========================================================
  // 3. Golden Retriever — AKC #3
  // ===========================================================
  withMeta("golden-retriever", {
    photos: [
      photo(12475794), photo(15859773), photo(12538668), photo(5763575),
      photo(8842133), photo(33381891), photo(12538676), photo(30646383),
      photo(13956616), photo(29252236), photo(14127401), photo(13590585),
      photo(17206208), photo(21644456), photo(35276154), photo(10361808),
      photo(29352257), photo(12538675), photo(11254998), photo(7643236),
      photo(6246667), photo(10361797), photo(7643253), photo(30502943),
    ],
    videos: [
      "https://videos.pexels.com/video-files/9190237/9190237-hd_1280_720_25fps.mp4",
      "https://videos.pexels.com/video-files/7515868/7515868-hd_1920_1080_30fps.mp4",
      "https://videos.pexels.com/video-files/7516713/7516713-hd_1280_720_30fps.mp4",
      "https://videos.pexels.com/video-files/7515876/7515876-hd_1920_1080_30fps.mp4",
      "https://videos.pexels.com/video-files/7516651/7516651-hd_1920_1080_30fps.mp4",
      "https://videos.pexels.com/video-files/31952416/13614196_1920_1080_50fps.mp4",
      "https://videos.pexels.com/video-files/27903218/12257745_1920_1080_25fps.mp4",
      "https://videos.pexels.com/video-files/29477854/12689083_1080_1920_30fps.mp4",
      "https://videos.pexels.com/video-files/32309993/13779612_1080_1920_30fps.mp4",
      "https://videos.pexels.com/video-files/18492963/18492963-hd_1920_1080_30fps.mp4",
    ],
    puppies: [
      {
        name: "Sunny", sex: "FEMALE", color: "Light golden", ageMonths: 3,
        weightLbs: "23.0", priceCents: 270000, status: "AVAILABLE",
        bio: "Sunny greets every human as though they have been away for a year. She has no reserve whatsoever and would be miserable in a quiet house.",
        temperament: "Extremely social, needs company most of the day.",
      },
      {
        name: "Hollis", sex: "MALE", color: "Golden", ageMonths: 3,
        weightLbs: "25.6", priceCents: 265000, status: "AVAILABLE",
        bio: "Hollis carries a toy at all times as a kind of emotional support. Take it away and he finds another within seconds.",
        temperament: "Soft, mouthy, responds beautifully to clicker work.",
      },
      {
        name: "Marlow", sex: "MALE", color: "Dark golden", ageMonths: 4,
        weightLbs: "29.8", priceCents: 280000, status: "PENDING",
        bio: "Marlow is the calmest Golden we have produced in three years. He watches, waits, and only then decides. Would make an excellent therapy prospect.",
        temperament: "Unusually settled, high handler focus.",
      },
      {
        name: "Poppy", sex: "FEMALE", color: "Cream", ageMonths: 2,
        weightLbs: "18.7", priceCents: 285000, status: "AVAILABLE",
        bio: "Poppy is our palest and our nosiest. Nothing happens in the house without her supervision.",
        temperament: "Curious, vocal, early scent-work aptitude.",
      },
      {
        name: "Finn", sex: "MALE", color: "Golden", ageMonths: 3,
        weightLbs: "26.2", priceCents: 260000, status: "AVAILABLE",
        bio: "Finn is water-obsessed and already swims properly. A home with any body of water will get the best out of him.",
        temperament: "Athletic, driven, needs real daily exercise.",
      },
      {
        name: "Clementine", sex: "FEMALE", color: "Golden", ageMonths: 3,
        weightLbs: "22.1", priceCents: 275000, status: "AVAILABLE",
        bio: "Clementine leans on people. Literally — she puts her full weight against your leg and stays. She dislikes being left even briefly.",
        temperament: "Affectionate, velcro, not suited to long workdays.",
      },
      {
        name: "Barley", sex: "MALE", color: "Light golden", ageMonths: 3,
        weightLbs: "24.9", priceCents: 265000, status: "AVAILABLE",
        bio: "Barley is the least dramatic dog in the litter. He eats, sleeps, plays, and has never once been the reason for a raised voice.",
        temperament: "Easygoing, tolerant, good first Golden.",
      },
      {
        name: "Rue", sex: "FEMALE", color: "Dark golden", ageMonths: 2,
        weightLbs: "19.4", priceCents: 290000, status: "AVAILABLE",
        bio: "Rue has the richest coat of the litter and the strongest opinions. She will need a handler who enjoys training rather than tolerates it.",
        temperament: "Bright, wilful, thrives with a job.",
      },
      {
        name: "Cedar", sex: "MALE", color: "Golden", ageMonths: 3,
        weightLbs: "27.0", priceCents: 270000, status: "ADOPTED",
        bio: "Cedar went home to a family in Asheville in May, where he now has 40 acres and a river.",
        temperament: "Confident, biddable, strong retrieve.",
      },
      {
        name: "Willa", sex: "FEMALE", color: "Cream", ageMonths: 3,
        weightLbs: "21.8", priceCents: 280000, status: "AVAILABLE",
        bio: "Willa is quietly clever. She learned to sit for the door in two sessions and has been negotiating ever since.",
        temperament: "Gentle, quick to learn, sensitive to tone.",
      },
    ],
  }),

  // ===========================================================
  // 4. German Shepherd — AKC #4
  // ===========================================================
  withMeta("german-shepherd", {
    photos: [
      photo(17820916), photo(32299573), photo(3709026), photo(9313633),
      photo(20600675), photo(20600673), photo(19949287), photo(20600678),
      photo(32500052), photo(28822571), photo(13015433), photo(20600677),
      photo(38626454), photo(20600685), photo(20600674),
    ],
    videos: [
      "https://videos.pexels.com/video-files/4107758/4107758-hd_1920_1080_25fps.mp4",
      "https://videos.pexels.com/video-files/4013049/4013049-hd_1920_1080_30fps.mp4",
      "https://videos.pexels.com/video-files/4014023/4014023-hd_1920_1080_30fps.mp4",
      "https://videos.pexels.com/video-files/13107340/13107340-hd_1080_1918_60fps.mp4",
      "https://videos.pexels.com/video-files/27597788/12180622_1080_1920_30fps.mp4",
      "https://videos.pexels.com/video-files/6941578/6941578-hd_1920_1080_30fps.mp4",
      "https://videos.pexels.com/video-files/6413967/6413967-hd_1920_1080_30fps.mp4",
      "https://videos.pexels.com/video-files/10944868/10944868-hd_1280_720_30fps.mp4",
      "https://videos.pexels.com/video-files/10945659/10945659-hd_1280_720_30fps.mp4",
      "https://videos.pexels.com/video-files/4166357/4166357-hd_1920_1080_30fps.mp4",
    ],
    puppies: [
      {
        name: "Kaiser", sex: "MALE", color: "Black & tan", ageMonths: 3,
        weightLbs: "28.4", priceCents: 310000, status: "AVAILABLE",
        bio: "Kaiser is the most driven puppy in the litter and the one we are fussiest about placing. He needs a working home — sport, scent, or service prospect.",
        temperament: "Very high drive, strong nerve, needs an experienced handler.",
      },
      {
        name: "Freya", sex: "FEMALE", color: "Sable", ageMonths: 3,
        weightLbs: "25.1", priceCents: 320000, status: "AVAILABLE",
        bio: "Freya thinks before she reacts, which in this breed is worth more than anything else on paper. Excellent temperament for a family that will still train seriously.",
        temperament: "Level-headed, thoughtful, recovers well from startle.",
      },
      {
        name: "Zev", sex: "MALE", color: "Black", ageMonths: 3,
        weightLbs: "29.0", priceCents: 315000, status: "PENDING",
        bio: "Zev is solid black and structurally the best of the litter. He is also the pushiest and will test every boundary you set.",
        temperament: "Bold, testing, needs consistent rules from day one.",
      },
      {
        name: "Astrid", sex: "FEMALE", color: "Black & red", ageMonths: 2,
        weightLbs: "21.6", priceCents: 300000, status: "AVAILABLE",
        bio: "Astrid is the softest of the group and the most people-focused. She would suit a quieter, structured household.",
        temperament: "Sensitive, handler-focused, dislikes chaos.",
      },
      {
        name: "Rex", sex: "MALE", color: "Black & tan", ageMonths: 4,
        weightLbs: "34.2", priceCents: 305000, status: "AVAILABLE",
        bio: "Rex is a month ahead and already crate-trained, lead-trained and clean overnight. Suitable for a home that wants a head start.",
        temperament: "Well-started, confident, strong food drive.",
      },
      {
        name: "Nala", sex: "FEMALE", color: "Sable", ageMonths: 3,
        weightLbs: "24.7", priceCents: 310000, status: "AVAILABLE",
        bio: "Nala watches the door. At twelve weeks. That instinct is why this breed is what it is, and why it needs managing from the start.",
        temperament: "Alert, watchful, needs early neutral socialisation.",
      },
      {
        name: "Falk", sex: "MALE", color: "Sable", ageMonths: 3,
        weightLbs: "27.9", priceCents: 305000, status: "AVAILABLE",
        bio: "Falk is the friendliest Shepherd puppy we have bred — genuinely delighted by strangers. Rare, and worth protecting with good handling.",
        temperament: "Outgoing, stable, lower guarding drive than typical.",
      },
      {
        name: "Sable", sex: "FEMALE", color: "Dark sable", ageMonths: 2,
        weightLbs: "22.0", priceCents: 325000, status: "AVAILABLE",
        bio: "Sable is our darkest and most striking. She is also the most independent and will not follow you around for reassurance.",
        temperament: "Independent, self-assured, low separation anxiety.",
      },
      {
        name: "Onyx", sex: "MALE", color: "Black", ageMonths: 3,
        weightLbs: "30.1", priceCents: 315000, status: "ADOPTED",
        bio: "Onyx went to a K9 handler in Virginia in April and is in training now. We get monthly updates.",
        temperament: "Exceptional drive and nerve, working placement.",
      },
      {
        name: "Greta", sex: "FEMALE", color: "Black & tan", ageMonths: 3,
        weightLbs: "24.3", priceCents: 300000, status: "AVAILABLE",
        bio: "Greta is the middle of every scale — drive, confidence, sensitivity. For a competent family home, that balance is exactly what you want.",
        temperament: "Balanced, adaptable, good all-round prospect.",
      },
    ],
  }),
];

/** Every breed slug, in the order we show them on /adopt. */
export const BREED_SLUGS = BREED_PROGRAMS.map((b) => b.slug);

/**
 * Deals photos out of the breed pool so each puppy gets six distinct images
 * and — critically — a primary photo no other puppy in the breed shares.
 * The grid is where duplicates would be obvious; detail-page overlap is fine.
 */
export function photosForPuppy(program: BreedProgram, index: number): string[] {
  const pool = program.photos;
  const primary = pool[index % pool.length];
  const rest: string[] = [];
  for (let i = 1; i < 6; i++) {
    rest.push(pool[(index + i * 7) % pool.length]);
  }
  return [primary, ...rest.filter((u) => u !== primary)].slice(0, 6);
}

export function videoForPuppy(program: BreedProgram, index: number): string {
  return program.videos[index % program.videos.length];
}
