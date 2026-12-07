import { z } from "zod";

/**
 * The short enquiry form that sits at the bottom of every puppy page.
 *
 * This is deliberately NOT the full adoption application (that lives in
 * application-schema.ts and is served at /apply/[slug]). Its job is to be
 * short enough that a serious buyer finishes it in under two minutes, while
 * still asking the four things every breeder screening guide agrees separate
 * a prepared home from an impulse one: where the dog will live, how long it
 * will be alone, what other animals it will meet, and whether the buyer has
 * thought about this breed specifically.
 *
 * Submitting it emails the buyer a branded PDF pack about the puppy they
 * asked about, and notifies us.
 */

export const HOME_TYPES = [
  { value: "HOUSE", label: "House" },
  { value: "APARTMENT", label: "Apartment" },
  { value: "CONDO", label: "Condo" },
  { value: "TOWNHOUSE", label: "Townhouse" },
  { value: "FARM", label: "Farm / acreage" },
  { value: "OTHER", label: "Other" },
] as const;

export const TIMELINES = [
  { value: "ASAP", label: "As soon as they're ready" },
  { value: "1_3_MONTHS", label: "In the next 1–3 months" },
  { value: "3_6_MONTHS", label: "In 3–6 months" },
  { value: "JUST_LOOKING", label: "Still researching the breed" },
] as const;

/**
 * Hours alone, as the bands the form actually offers.
 *
 * Stored as a number so the schema and any future reporting stay numeric, but
 * echoed back to the buyer as the band they picked — a pack that says "4"
 * where they chose "Up to 4h" reads like we mis-recorded them.
 */
export const HOURS_ALONE_BANDS = [
  { value: 1, label: "Rarely alone" },
  { value: 4, label: "Up to 4h" },
  { value: 6, label: "5-6h" },
  { value: 8, label: "7-8h" },
  { value: 10, label: "More than 8h" },
] as const;

export function hoursAloneLabel(hours: number) {
  return (
    HOURS_ALONE_BANDS.find((b) => b.value === hours)?.label ??
    `${hours} hours`
  );
}

export const puppyPackSchema = z.object({
  petSlug: z.string().min(1),

  fullName: z.string().min(2, "Please enter your full name").max(120),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().min(7, "We call before we place a puppy").max(40),
  postalCode: z.string().min(3, "Required").max(12),

  homeType: z.enum(["HOUSE", "APARTMENT", "CONDO", "TOWNHOUSE", "FARM", "OTHER"]),

  // The single most predictive question on any breeder application.
  hoursAlone: z.coerce
    .number({ invalid_type_error: "Enter a number of hours" })
    .min(0, "Cannot be negative")
    .max(24, "There are only 24 hours in a day"),

  hasOtherPets: z.boolean(),
  otherPetsDetail: z.string().max(500).optional().or(z.literal("")),

  hasChildren: z.boolean(),
  childrenAges: z.string().max(120).optional().or(z.literal("")),

  ownedBreedBefore: z.boolean(),

  timeline: z.enum(["ASAP", "1_3_MONTHS", "3_6_MONTHS", "JUST_LOOKING"]),

  message: z.string().max(1500).optional().or(z.literal("")),

  // Buyers must actively acknowledge the breed-specific downsides. This is
  // both an honesty measure and a real filter — it is the question that stops
  // the wrong home before a deposit ever changes hands.
  acknowledgedBreedRealities: z.literal(true, {
    errorMap: () => ({
      message: "Please confirm you've read what this breed needs",
    }),
  }),

  // Pay everything at once, or a 30% down payment now and the rest at handover.
  paymentPlan: z.enum(["DEPOSIT", "FULL"]).default("DEPOSIT"),

  // Honeypot. Real users never see or fill this.
  website: z.string().max(0).optional().or(z.literal("")),
});

export type PuppyPackValues = z.infer<typeof puppyPackSchema>;

export function homeTypeLabel(value: string) {
  return HOME_TYPES.find((h) => h.value === value)?.label ?? value;
}

export function timelineLabel(value: string) {
  return TIMELINES.find((t) => t.value === value)?.label ?? value;
}
