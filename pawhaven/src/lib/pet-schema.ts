import { z } from "zod";

export const petStatusOptions = [
  { value: "INTAKE", label: "Intake" },
  { value: "MEDICAL_HOLD", label: "Medical hold" },
  { value: "AVAILABLE", label: "Available" },
  { value: "PENDING", label: "Pending" },
  { value: "FOSTERED", label: "In foster" },
  { value: "ADOPTED", label: "Adopted" },
  { value: "RETURNED", label: "Returned" },
  { value: "ARCHIVED", label: "Archived" },
] as const;

export const intakeSourceOptions = [
  { value: "STRAY", label: "Stray" },
  { value: "OWNER_SURRENDER", label: "Owner surrender" },
  { value: "TRANSFER", label: "Transfer" },
  { value: "BORN_IN_CARE", label: "Born in care" },
  { value: "RETURN", label: "Return" },
] as const;

export const sizeOptions = [
  { value: "TOY", label: "Toy" },
  { value: "SMALL", label: "Small" },
  { value: "MEDIUM", label: "Medium" },
  { value: "LARGE", label: "Large" },
  { value: "GIANT", label: "Giant" },
] as const;

export const sexOptions = [
  { value: "FEMALE", label: "Female" },
  { value: "MALE", label: "Male" },
  { value: "UNKNOWN", label: "Unknown" },
] as const;

export const energyOptions = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "VERY_HIGH", label: "Very high" },
] as const;

export const compatibilityOptions = [
  { value: "YES", label: "Yes" },
  { value: "WITH_TRAINING", label: "With training" },
  { value: "NO", label: "Best not" },
  { value: "UNKNOWN", label: "Unknown" },
] as const;

const optionalNumber = z
  .union([
    z.coerce.number().min(0).max(1000),
    z.literal(""),
    z.literal(null),
  ])
  .optional();

const optionalString = z.string().optional().or(z.literal(""));

export const petSchema = z.object({
  slug: z
    .string()
    .min(2, "Slug must be at least 2 characters")
    .regex(
      /^[a-z0-9-]+$/,
      "Lowercase letters, numbers, and hyphens only",
    ),
  name: z.string().min(1, "Required"),
  status: z.enum([
    "INTAKE",
    "MEDICAL_HOLD",
    "AVAILABLE",
    "PENDING",
    "FOSTERED",
    "ADOPTED",
    "RETURNED",
    "ARCHIVED",
  ]),
  intakeSource: z.enum([
    "STRAY",
    "OWNER_SURRENDER",
    "TRANSFER",
    "BORN_IN_CARE",
    "RETURN",
  ]),
  breedPrimary: optionalString,
  breedSecondary: optionalString,
  sex: z.enum(["MALE", "FEMALE", "UNKNOWN"]),
  ageMonths: optionalNumber,
  size: z.enum(["TOY", "SMALL", "MEDIUM", "LARGE", "GIANT"]),
  weightLbs: optionalNumber,
  color: optionalString,
  bio: optionalString,
  temperamentNotes: optionalString,
  energyLevel: z.enum(["LOW", "MEDIUM", "HIGH", "VERY_HIGH"]),
  goodWithKids: z.enum(["YES", "NO", "WITH_TRAINING", "UNKNOWN"]),
  goodWithDogs: z.enum(["YES", "NO", "WITH_TRAINING", "UNKNOWN"]),
  goodWithCats: z.enum(["YES", "NO", "WITH_TRAINING", "UNKNOWN"]),
  isHouseTrained: z.boolean(),
  hasSpecialNeeds: z.boolean(),
  specialNeedsNotes: optionalString,
  adoptionFeeCents: z.coerce.number().min(0).max(5_000_000), // up to $50,000
  microchipId: optionalString,
  isSpayedNeutered: z.boolean(),
  shelterCity: optionalString,
  shelterState: optionalString,
  shelterZip: optionalString,
  holdUntil: optionalString,
});

export type PetValues = z.infer<typeof petSchema>;
