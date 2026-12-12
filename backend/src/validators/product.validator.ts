import { z } from "zod";

const decimalString = z
  .union([z.string(), z.number()])
  .transform((value, ctx) => {
    const text = typeof value === "number" ? String(value) : value.trim();
    if (!/^\d+(?:\.\d{1,2})?$/.test(text)) {
      ctx.addIssue({
        code: "custom",
        message: "Price must be a valid non-negative decimal",
      });
      return z.NEVER;
    }
    return text;
  });

export const productCreateSchema = z.object({
  name: z.string().trim().min(1, "Product name is required").max(150),
  description: z.string().trim().max(1000).optional(),
  categoryId: z.string().min(1, "Category ID is required"),
  currentPrice: decimalString,
  isAvailable: z.boolean().optional(),
});

export const productUpdateSchema = z
  .object({
    name: z.string().trim().min(1).max(150).optional(),
    description: z.string().trim().max(1000).nullable().optional(),
    categoryId: z.string().min(1).optional(),
  })
  .refine(
    (value) => Object.keys(value).length > 0,
    "At least one field is required",
  );

export const priceUpdateSchema = z.object({
  currentPrice: decimalString,
});

export const availabilityUpdateSchema = z.object({
  isAvailable: z.boolean(),
});
