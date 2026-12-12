import { z } from "zod";

export const CATEGORY_STICKERS = [
  "beverages",
  "snacks",
  "canned-goods",
  "instant-noodles",
  "personal-care",
  "household",
  "condiments",
  "rice-and-grains",
  "others",
] as const;

export const categoryCreateSchema = z.object({
  name: z.string().trim().min(1, "Category name is required").max(100),
  description: z.string().trim().max(500).optional(),
  sticker: z.enum(CATEGORY_STICKERS),
});

export const categoryUpdateSchema = categoryCreateSchema.partial();
