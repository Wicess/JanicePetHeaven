import { KENNEL } from "@/lib/kennel";
import { lookPhrase, parseLook } from "@/lib/puppy-look";
import { petPath } from "@/lib/pet-path";
interface PetForJsonLd {
  slug: string;
  name: string;
  bio: string | null;
  breedPrimary: string | null;
  breedSecondary: string | null;
  sex: string;
  status: string;
  adoptionFeeCents: number;
  shelterCity: string | null;
  shelterState: string | null;
  color: string | null;
  /** caption = the same alt text the page shows for that photo */
  photos: { url: string; caption: string }[];
}

/* The status enum predates the breeder model (it was a rescue's), so the
   names are historical: INTAKE / MEDICAL_HOLD are puppies not yet ready to
   go home, FOSTERED is one placed but not final. Anything unknown falls to
   LimitedAvailability, never InStock — overstating availability in a
   product snippet is worse than understating it. */
const availability: Record<string, string> = {
  AVAILABLE: "https://schema.org/InStock",
  RETURNED: "https://schema.org/InStock",
  PENDING: "https://schema.org/LimitedAvailability",
  FOSTERED: "https://schema.org/LimitedAvailability",
  MEDICAL_HOLD: "https://schema.org/PreOrder",
  INTAKE: "https://schema.org/PreOrder",
  ADOPTED: "https://schema.org/SoldOut",
  ARCHIVED: "https://schema.org/Discontinued",
};

export function petToJsonLd(pet: PetForJsonLd, siteUrl: string) {
  const breed =
    [pet.breedPrimary, pet.breedSecondary].filter(Boolean).join(" / ") ||
    "Mixed breed";

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${pet.name} — ${lookPhrase(breed, parseLook(pet.color))} puppy`,
    ...(parseLook(pet.color).colour ? { color: parseLook(pet.color).colour } : {}),
    description:
      pet.bio ?? `${pet.name}, a ${breed} puppy for sale from a health-tested breeding program.`,
    image: pet.photos.map((p) => ({ "@type": "ImageObject", contentUrl: p.url, url: p.url, caption: p.caption, name: p.caption })),
    url: `${siteUrl}${petPath(pet)}`,
    category: "Animals & Pet Supplies > Live Animals",
    brand: { "@type": "Brand", name: KENNEL.name },
    additionalProperty: [
      {
        "@type": "PropertyValue",
        name: "Breed",
        value: breed,
      },
      {
        "@type": "PropertyValue",
        name: "Sex",
        value: pet.sex,
      },
    ],
    offers: {
      "@type": "Offer",
      url: `${siteUrl}${petPath(pet)}`,
      // Price only when the business publishes prices (KENNEL.publishPrices):
      // otherwise it is disclosed in the emailed pack, and putting it here
      // would leak it into search results.
      ...(KENNEL.publishPrices && pet.adoptionFeeCents > 0
        ? {
            price: (pet.adoptionFeeCents / 100).toFixed(2),
            priceCurrency: "USD",
          }
        : {}),
      availability:
        availability[pet.status] ?? "https://schema.org/LimitedAvailability",
      // Delivered nationwide, so the offer is not tied to one city.
      areaServed: { "@type": "Country", name: "United States" },
      seller: {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: KENNEL.name,
      },
    },
  };
}
