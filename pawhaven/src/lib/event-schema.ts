import { z } from "zod";

export const EVENT_TYPES = [
  { value: "ADOPTION_FAIR", label: "Adoption fair" },
  { value: "MEET_AND_GREET", label: "Meet & greet" },
  { value: "FUNDRAISER", label: "Fundraiser" },
  { value: "VACCINATION_DRIVE", label: "Vaccination drive" },
  { value: "COMMUNITY", label: "Community" },
] as const;

export const eventSchema = z
  .object({
    slug: z
      .string()
      .min(2)
      .regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers, and hyphens only"),
    title: z.string().min(2),
    description: z.string().optional().or(z.literal("")),
    startTime: z.string().min(1, "Start time is required"),
    endTime: z.string().min(1, "End time is required"),
    location: z.string().optional().or(z.literal("")),
    capacity: z
      .union([z.coerce.number().min(0), z.literal("")])
      .optional(),
    type: z.enum([
      "ADOPTION_FAIR",
      "MEET_AND_GREET",
      "FUNDRAISER",
      "VACCINATION_DRIVE",
      "COMMUNITY",
    ]),
    coverImage: z.string().optional().or(z.literal("")),
    isPublished: z.boolean(),
  })
  .refine((v) => new Date(v.endTime) > new Date(v.startTime), {
    message: "End time must be after start time",
    path: ["endTime"],
  });

export type EventValues = z.infer<typeof eventSchema>;
