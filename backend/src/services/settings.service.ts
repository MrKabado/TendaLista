import { prisma } from "../config/database.js";

export const settingsService = {
  get() {
    return prisma.storeSettings.findUnique({ where: { id: 1 } });
  },
  update(data: {
    storeName: string;
    description: string;
    contactNumber?: string | null;
    address?: string | null;
  }) {
    return prisma.storeSettings.upsert({
      where: { id: 1 },
      create: { id: 1, ...data },
      update: data,
    });
  },
};
