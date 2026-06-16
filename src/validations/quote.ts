import { z } from "zod";

export const quoteSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Quote name is required"),

  productId: z
    .string()
    .min(1, "Product is required"),

  tierId: z
    .string()
    .min(1, "Tier is required"),

  seats: z.coerce
    .number()
    .int()
    .positive("Seats must be greater than 0"),

  term: z.enum([
    "MONTHLY",
    "ANNUAL",
    "TWO_YEAR",
  ]),

  discount: z.coerce
    .number()
    .min(0, "Discount cannot be negative")
    .max(100, "Discount cannot exceed 100%")
    .default(0),

  addons: z.array(
    z.object({
      tierFeatureId: z
        .string()
        .min(1, "Tier feature is required"),

      seats: z.coerce
        .number()
        .int()
        .positive()
        .optional(),
    })
  ).default([]),
});

export type QuoteInput = z.infer<typeof quoteSchema>;