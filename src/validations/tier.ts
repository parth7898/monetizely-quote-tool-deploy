import { z } from "zod";

export const tierSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Tier name is required"),

  productId: z
    .string()
    .min(1, "Product is required"),

  basePricePerSeat: z.coerce
    .number()
    .positive("Price must be greater than 0"),
});

export type TierInput = z.infer<typeof tierSchema>;