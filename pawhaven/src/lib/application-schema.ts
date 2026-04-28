import { z } from "zod";

export const HOUSING_OPTIONS = [
  { value: "HOUSE", label: "House" },
  { value: "APARTMENT", label: "Apartment" },
  { value: "CONDO", label: "Condo" },
  { value: "TOWNHOUSE", label: "Townhouse" },
  { value: "MOBILE", label: "Mobile / RV" },
  { value: "FARM", label: "Farm / acreage" },
  { value: "OTHER", label: "Other" },
] as const;

const housingEnum = z.enum([
  "HOUSE",
  "APARTMENT",
  "CONDO",
  "TOWNHOUSE",
  "MOBILE",
  "FARM",
  "OTHER",
]);

export const applicationSchema = z.object({
  // Step 1 — About you
  fullName: z.string().min(2, "Enter your full name"),
  email: z.string().email("Enter a valid email"),
  phone: z.string().min(7, "Enter your phone number"),

  // Step 2 — Where you live
  addressLine1: z.string().min(2, "Required"),
  addressLine2: z.string().optional().or(z.literal("")),
  city: z.string().min(2, "Required"),
  state: z.string().min(2, "Required").max(2, "Use the 2-letter code"),
  postalCode: z.string().min(3, "Required"),
  housingType: housingEnum,
  ownsHome: z.boolean(),
  landlordName: z.string().optional().or(z.literal("")),
  landlordPhone: z.string().optional().or(z.literal("")),
  hasYard: z.boolean(),
  hasFence: z.boolean(),
  fenceHeightFt: z
    .union([z.coerce.number().min(0).max(20), z.literal("")])
    .optional(),

  // Step 3 — Household
  householdSize: z.coerce.number().min(1, "At least 1").max(20),
  hasChildren: z.boolean(),
  childrenAges: z.string().optional().or(z.literal("")),
  workSchedule: z.string().min(2, "Tell us about your schedule"),
  hoursAlone: z.coerce.number().min(0).max(24),

  // Step 4 — Pet history
  currentPets: z.string().optional().or(z.literal("")),
  pastPets: z.string().optional().or(z.literal("")),
  vetName: z.string().optional().or(z.literal("")),
  vetPhone: z.string().optional().or(z.literal("")),

  // Step 5 — Why this dog
  fitNarrative: z
    .string()
    .min(20, "A short paragraph helps us match you well."),
});

export type ApplicationValues = z.infer<typeof applicationSchema>;

export interface FormStep {
  id: string;
  title: string;
  blurb: string;
  fields: (keyof ApplicationValues)[];
}

export const FORM_STEPS: FormStep[] = [
  {
    id: "about-you",
    title: "About you",
    blurb: "How can we get in touch?",
    fields: ["fullName", "email", "phone"],
  },
  {
    id: "where-you-live",
    title: "Where you live",
    blurb: "Tell us about your home setup.",
    fields: [
      "addressLine1",
      "addressLine2",
      "city",
      "state",
      "postalCode",
      "housingType",
      "ownsHome",
      "landlordName",
      "landlordPhone",
      "hasYard",
      "hasFence",
      "fenceHeightFt",
    ],
  },
  {
    id: "household",
    title: "Your household",
    blurb: "Who else lives there, and what's a normal day look like?",
    fields: [
      "householdSize",
      "hasChildren",
      "childrenAges",
      "workSchedule",
      "hoursAlone",
    ],
  },
  {
    id: "pet-history",
    title: "Pet history",
    blurb: "Past, present, and your veterinary contact.",
    fields: ["currentPets", "pastPets", "vetName", "vetPhone"],
  },
  {
    id: "why",
    title: "Why this dog",
    blurb: "A short paragraph in your own words.",
    fields: ["fitNarrative"],
  },
];

export const APPLICATION_DEFAULTS: ApplicationValues = {
  fullName: "",
  email: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  postalCode: "",
  housingType: "HOUSE",
  ownsHome: true,
  landlordName: "",
  landlordPhone: "",
  hasYard: false,
  hasFence: false,
  fenceHeightFt: "",
  householdSize: 1,
  hasChildren: false,
  childrenAges: "",
  workSchedule: "",
  hoursAlone: 0,
  currentPets: "",
  pastPets: "",
  vetName: "",
  vetPhone: "",
  fitNarrative: "",
};
