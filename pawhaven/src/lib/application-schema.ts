import { z } from "zod";

/**
 * Slim application — six fields. The richer household / housing fields are
 * gathered later in person during the meet-and-greet.
 */
export const applicationSchema = z.object({
  fullName: z.string().min(2, "Enter your full name"),
  email: z.string().email("Enter a valid email"),
  phone: z.string().min(7, "Enter your phone number"),
  city: z.string().min(2, "Enter your city"),
  state: z
    .string()
    .min(2, "Use the 2-letter code")
    .max(2, "Use the 2-letter code"),
  interest: z
    .string()
    .min(20, "A short paragraph helps us match you well."),
});

export type ApplicationValues = z.infer<typeof applicationSchema>;

export const APPLICATION_DEFAULTS: ApplicationValues = {
  fullName: "",
  email: "",
  phone: "",
  city: "",
  state: "",
  interest: "",
};
