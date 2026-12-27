import { prisma } from "../config/database.js";
import { HttpError } from "../middlewares/error.middleware.js";
import { incrementProductListVersion } from "./product-version.service.js";

export const categoryService = {
  async list(search?: string) {
    return prisma.category.findMany({
      where: search
        ? { name: { contains: search, mode: "insensitive" } }
        : undefined,
      include: { _count: { select: { products: true } } },
      orderBy: { name: "asc" },
    });
  },
  async get(id: string) {
    const category = await prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    });
    if (!category) throw new HttpError(404, "Category not found");
    return category;
  },
  create(data: { name: string; description?: string; sticker: string }) {
    return prisma.category.create({ data });
  },
  async update(
    id: string,
    data: { name?: string; description?: string; sticker?: string },
  ) {
    return prisma.$transaction(async (tx) => {
      const current = await tx.category.findUnique({ where: { id } });
      if (!current) throw new HttpError(404, "Category not found");
      const changed =
        (data.name !== undefined && data.name !== current.name) ||
        (data.description !== undefined &&
          data.description !== current.description) ||
        (data.sticker !== undefined && data.sticker !== current.sticker);
      if (!changed) {
        return tx.category.findUniqueOrThrow({
          where: { id },
          include: { _count: { select: { products: true } } },
        });
      }
      const category = await tx.category.update({
        where: { id },
        data,
        include: { _count: { select: { products: true } } },
      });
      await incrementProductListVersion(tx);
      return category;
    });
  },
  async delete(id: string) {
    const category = await prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    });
    if (!category) throw new HttpError(404, "Category not found");
    if (category._count.products > 0) {
      throw new HttpError(
        409,
        "Category cannot be deleted while it still has products",
      );
    }
    await prisma.category.delete({ where: { id } });
  },
};
