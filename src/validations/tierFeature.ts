import { z } from "zod";

export const tierFeatureSchema = z
  .object({
    tierId: z
      .string()
      .min(1, "Tier is required"),

    featureId: z
      .string()
      .min(1, "Feature is required"),

    availability: z.enum([
      "INCLUDED",
      "ADDON",
      "NOT_AVAILABLE",
    ]),

    pricingModel: z
      .enum([
        "FIXED",
        "PER_SEAT",
        "PERCENTAGE",
      ])
      .nullable()
      .optional(),

    price: z.coerce
      .number()
      .nullable()
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.availability === "ADDON") {
      if (!data.pricingModel) {
        ctx.addIssue({
          code: "custom",
          message:
            "Pricing model is required",
          path: ["pricingModel"],
        });
      }

      if (
        data.price === null ||
        data.price === undefined ||
        data.price <= 0
      ) {
        ctx.addIssue({
          code: "custom",
          message:
            "Price must be greater than 0",
          path: ["price"],
        });
      }
    }
  });

export type TierFeatureInput =
  z.infer<typeof tierFeatureSchema>;