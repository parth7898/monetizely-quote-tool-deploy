import { z } from "zod";

export const featureSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Feature name must be at least 2 characters")
    .max(100, "Feature name cannot exceed 100 characters"),
});

export type FeatureInput = z.infer<typeof featureSchema>;