import { prisma } from "../config/database.js";
import { HttpError } from "../middlewares/error.middleware.js";
import type { Prisma } from "../generated/prisma/client.js";

const productInclude = { category: true } as const;

function normalizePrice(value: string) {
  return value.replace(/(\.\d*?[1-9])0+$/, "$1").replace(/\.0+$/, "");
}

async function generateItemNumber(tx: Prisma.TransactionClient) {
  const rows = await tx.$queryRaw<Array<{ next_value: string }>>`
    SELECT nextval('product_item_number_seq')::text AS next_value
  `;
  return `TL-${String(Number(rows[0].next_value)).padStart(6, "0")}`;
}

export const productService = {
  async list(params: {
    search?: string;
    categoryId?: string;
    isAvailable?: boolean;
    page: number;
    limit: number;
    sort: "name" | "createdAt" | "currentPrice";
    order: "asc" | "desc";
  }) {
    const skip = (params.page - 1) * params.limit;
    const where = {
      ...(params.search
        ? { name: { contains: params.search, mode: "insensitive" as const } }
        : {}),
      ...(params.categoryId ? { categoryId: params.categoryId } : {}),
      ...(params.isAvailable !== undefined
        ? { isAvailable: params.isAvailable }
        : {}),
    };
    const [items, total] = await prisma.$transaction([
      prisma.product.findMany({
        where,
        include: productInclude,
        skip,
        take: params.limit,
        orderBy: { [params.sort]: params.order },
      }),
      prisma.product.count({ where }),
    ]);
    return { items, total };
  },
  async get(id: string) {
    const product = await prisma.product.findUnique({
      where: { id },
      include: productInclude,
    });
    if (!product) throw new HttpError(404, "Product not found");
    return product;
  },
  async getByItemNumber(itemNumber: string) {
    const product = await prisma.product.findUnique({
      where: { itemNumber },
      include: productInclude,
    });
    if (!product) throw new HttpError(404, "Product not found");
    return product;
  },
  async create(data: {
    name: string;
    description?: string;
    categoryId: string;
    currentPrice: string;
    isAvailable?: boolean;
  }) {
    return prisma.$transaction(async (tx) => {
      const category = await tx.category.findUnique({
        where: { id: data.categoryId },
      });
      if (!category) throw new HttpError(404, "Category not found");
      const itemNumber = await generateItemNumber(tx);
      return tx.product.create({
        data: {
          itemNumber,
          name: data.name,
          description: data.description,
          categoryId: data.categoryId,
          currentPrice: data.currentPrice,
          isAvailable: data.isAvailable ?? true,
        },
        include: productInclude,
      });
    });
  },
  async update(
    id: string,
    data: { name?: string; description?: string | null; categoryId?: string },
  ) {
    await this.get(id);
    if (data.categoryId) {
      const category = await prisma.category.findUnique({
        where: { id: data.categoryId },
      });
      if (!category) throw new HttpError(404, "Category not found");
    }
    return prisma.product.update({
      where: { id },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.description !== undefined
          ? { description: data.description }
          : {}),
        ...(data.categoryId !== undefined
          ? { categoryId: data.categoryId }
          : {}),
      },
      include: productInclude,
    });
  },
  async updatePrice(id: string, currentPrice: string) {
    return prisma.$transaction(async (tx) => {
      const product = await tx.product.findUnique({ where: { id } });
      if (!product) throw new HttpError(404, "Product not found");
      if (
        normalizePrice(product.currentPrice.toString()) ===
        normalizePrice(currentPrice)
      ) {
        return tx.product.findUniqueOrThrow({
          where: { id },
          include: productInclude,
        });
      }
      return tx.product.update({
        where: { id },
        data: { previousPrice: product.currentPrice, currentPrice },
        include: productInclude,
      });
    });
  },
  async updateAvailability(id: string, isAvailable: boolean) {
    await this.get(id);
    return prisma.product.update({
      where: { id },
      data: { isAvailable },
      include: productInclude,
    });
  },
  async delete(id: string) {
    await this.get(id);
    await prisma.product.delete({ where: { id } });
  },
};
