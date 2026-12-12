import { prisma } from "../config/database.js";
import { HttpError } from "../middlewares/error.middleware.js";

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
    await this.get(id);
    return prisma.category.update({ where: { id }, data });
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
