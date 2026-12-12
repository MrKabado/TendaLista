import { z } from "zod";

export const settingsSchema = z.object({
  storeName: z.string().trim().min(1).max(150),
  description: z.string().trim().max(1000),
  contactNumber: z.string().trim().max(50).optional().nullable(),
  address: z.string().trim().max(500).optional().nullable(),
});
