import { prisma } from "../config/database.js";

export const dashboardService = {
  async summary() {
    const [
      totalProducts,
      totalCategories,
      availableProducts,
      unavailableProducts,
      recentlyAdded,
      recentlyUpdated,
    ] = await Promise.all([
      prisma.product.count(),
      prisma.category.count(),
      prisma.product.count({ where: { isAvailable: true } }),
      prisma.product.count({ where: { isAvailable: false } }),
      prisma.product.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: { category: true },
      }),
      prisma.product.findMany({
        take: 5,
        orderBy: { updatedAt: "desc" },
        include: { category: true },
      }),
    ]);
    return {
      totalProducts,
      totalCategories,
      availableProducts,
      unavailableProducts,
      recentlyAdded,
      recentlyUpdated,
    };
  },
};
