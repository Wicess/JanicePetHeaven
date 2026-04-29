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
  photos: { url: string }[];
}

const availability: Record<string, string> = {
  AVAILABLE: "https://schema.org/InStock",
  PENDING: "https://schema.org/LimitedAvailability",
  MEDICAL_HOLD: "https://schema.org/PreOrder",
  INTAKE: "https://schema.org/PreOrder",
  FOSTERED: "https://schema.org/InStock",
  ADOPTED: "https://schema.org/SoldOut",
};

export function petToJsonLd(pet: PetForJsonLd, siteUrl: string) {
  const breed =
    [pet.breedPrimary, pet.breedSecondary].filter(Boolean).join(" / ") ||
    "Mixed breed";

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: pet.name,
    description:
      pet.bio ?? `Meet ${pet.name}, a ${breed} looking for a forever home.`,
    image: pet.photos.map((p) => p.url),
    url: `${siteUrl}/adopt/${pet.slug}`,
    category: "Pet Adoption",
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
      url: `${siteUrl}/adopt/${pet.slug}`,
      priceCurrency: "USD",
      price: (pet.adoptionFeeCents / 100).toFixed(2),
      availability:
        availability[pet.status] ?? "https://schema.org/InStock",
      areaServed:
        pet.shelterCity && pet.shelterState
          ? `${pet.shelterCity}, ${pet.shelterState}`
          : undefined,
      seller: {
        "@type": "Organization",
        name: "AdoptSphere",
      },
    },
  };
}
