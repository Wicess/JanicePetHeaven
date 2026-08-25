import { z } from "zod";

/**
 * The enquiry, not the adoption application.
 *
 * This used to be a five-step form asking for housing type, landlord contact,
 * fence height, household size, work schedule, hours alone, vet details and a
 * written paragraph — roughly twenty answers before a stranger had heard back
 * from us once. That is a lot to ask of someone who has decided nothing yet,
 * and it was asking it in the wrong place: the real screening happens on the
 * pack we email out, which the adopter fills in and returns.
 *
 * So this collects only what we need to send that pack and follow it up: who
 * they are, how to reach them, and where to post it. Everything else moved to
 * the pack. The Application columns for the dropped answers are all nullable
 * and stay in the schema, so historic applications keep their detail and the
 * admin views keep rendering it.
 */
export const applicationSchema = z.object({
  fullName: z.string().min(2, "Enter your full name"),
  email: z.string().email("Enter a valid email"),
  phone: z.string().min(7, "Enter your phone number"),

  addressLine1: z.string().min(2, "Enter your street address"),
  addressLine2: z.string().optional().or(z.literal("")),
  city: z.string().min(2, "Enter your city"),
  state: z.string().min(2, "Required").max(2, "Use the 2-letter code"),
  postalCode: z.string().min(3, "Enter your ZIP code"),
});

export type ApplicationValues = z.infer<typeof applicationSchema>;

export const APPLICATION_DEFAULTS: ApplicationValues = {
  fullName: "",
  email: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  postalCode: "",
};
