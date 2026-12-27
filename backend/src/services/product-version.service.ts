import { prisma } from "../config/database.js";
import type { Prisma } from "../generated/prisma/client.js";

export async function incrementProductListVersion(
  transaction: Prisma.TransactionClient,
) {
  return transaction.productListVersion.update({
    where: { id: 1 },
    data: { version: { increment: 1 } },
  });
}

export const productVersionService = {
  async get() {
    const version = await prisma.productListVersion.findUnique({
      where: { id: 1 },
    });
    if (!version) throw new Error("Product list version record is missing");
    return version;
  },
};
