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

/** How the puppy reaches the buyer. Fees for the two delivery options are
 *  quoted per puppy (they move with fuel and airfare), never invented here. */
export const DELIVERY_CHOICES = [
  { value: "PICKUP", label: "Collect in person", note: "Free. By appointment at our home." },
  { value: "GROUND", label: "Ground delivery", note: "A staff member drives your puppy to your door, stopping every 2-3 hours. Fee quoted to you." },
  { value: "FLIGHT_NANNY", label: "Flight nanny", note: "A person flies with your puppy in the cabin and hands over at your nearest major airport. Fee quoted to you." },
] as const;

/** The payment rails the reservation flow actually supports. */
export const PAYMENT_METHODS = [
  { value: "ZELLE", label: "Zelle" },
  { value: "BANK_TRANSFER", label: "Bank transfer" },
  { value: "CHECK", label: "Check" },
] as const;

export const CONTACT_METHODS = [
  { value: "CALL", label: "Phone call" },
  { value: "TEXT", label: "Text message" },
  { value: "WHATSAPP", label: "WhatsApp" },
  { value: "EMAIL", label: "Email" },
] as const;

export function deliveryLabel(value: string | null | undefined) {
  return DELIVERY_CHOICES.find((d) => d.value === value)?.label ?? "Not chosen";
}
export function paymentMethodLabel(value: string | null | undefined) {
  return PAYMENT_METHODS.find((m) => m.value === value)?.label ?? "Not chosen";
}
export function contactMethodLabel(value: string | null | undefined) {
  return CONTACT_METHODS.find((m) => m.value === value)?.label ?? "Not chosen";
}

export const puppyPackSchema = z.object({
  petSlug: z.string().min(1),

  fullName: z.string().min(2, "Please enter your full name").max(120),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().min(7, "We call before we place a puppy").max(40),
  preferredContact: z.enum(["CALL", "TEXT", "WHATSAPP", "EMAIL"]).default("CALL"),

  // Full address: needed for the sales contract, the invoice and delivery.
  addressLine1: z.string().trim().min(4, "Enter your street address").max(160),
  addressLine2: z.string().trim().max(80).optional().or(z.literal("")),
  city: z.string().trim().min(2, "Enter your city").max(80),
  state: z.string().regex(/^[A-Z]{2}$/, "Choose your state"),
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{5}(-\d{4})?$/, "Enter a 5-digit ZIP code"),

  deliveryMethod: z.enum(["PICKUP", "GROUND", "FLIGHT_NANNY"], {
    errorMap: () => ({ message: "Choose how you'd like to receive your puppy" }),
  }),
  paymentMethod: z.enum(["ZELLE", "BANK_TRANSFER", "CHECK"], {
    errorMap: () => ({ message: "Choose how you'd like to pay" }),
  }),
  isAdult: z.literal(true, {
    errorMap: () => ({ message: "You must be 18 or older to buy a puppy" }),
  }),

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
