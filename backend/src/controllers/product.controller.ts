import type { Request, Response } from "express";
import { z } from "zod";
import { productService } from "../services/product.service.js";
import { productVersionService } from "../services/product-version.service.js";
import { success } from "../utils/api-response.js";

const listQuerySchema = z.object({
  search: z.string().trim().optional(),
  categoryId: z.string().optional(),
  isAvailable: z.enum(["true", "false"]).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  sort: z.enum(["name", "createdAt", "currentPrice"]).default("createdAt"),
  order: z.enum(["asc", "desc"]).default("desc"),
});

function param(value: string | string[]): string {
  return Array.isArray(value) ? value[0] : value;
}

export const productController = {
  async version(_req: Request, res: Response) {
    const version = await productVersionService.get();
    res.setHeader("Cache-Control", "no-store");
    return success(res, 200, "Product list version retrieved successfully", {
      version: version.version,
      updatedAt: version.updatedAt,
    });
  },
  async list(req: Request, res: Response) {
    const query = listQuerySchema.parse(req.query);
    const result = await productService.list({
      ...query,
      isAvailable:
        query.isAvailable === undefined
          ? undefined
          : query.isAvailable === "true",
    });
    const totalPages = Math.ceil(result.total / query.limit);
    return success(res, 200, "Products retrieved successfully", result.items, {
      page: query.page,
      limit: query.limit,
      total: result.total,
      totalPages,
    });
  },
  async get(req: Request, res: Response) {
    const product = await productService.get(param(req.params.id));
    return success(res, 200, "Product retrieved successfully", product);
  },
  async getByItemNumber(req: Request, res: Response) {
    const product = await productService.getByItemNumber(
      param(req.params.itemNumber),
    );
    return success(res, 200, "Product retrieved successfully", product);
  },
  async create(req: Request, res: Response) {
    const product = await productService.create(req.body);
    return success(res, 201, "Product created successfully", product);
  },
  async update(req: Request, res: Response) {
    const product = await productService.update(param(req.params.id), req.body);
    return success(res, 200, "Product updated successfully", product);
  },
  async updatePrice(req: Request, res: Response) {
    const product = await productService.updatePrice(
      param(req.params.id),
      req.body.currentPrice,
    );
    return success(res, 200, "Product price updated successfully", product);
  },
  async updateAvailability(req: Request, res: Response) {
    const product = await productService.updateAvailability(
      param(req.params.id),
      req.body.isAvailable,
    );
    return success(
      res,
      200,
      "Product availability updated successfully",
      product,
    );
  },
  async delete(req: Request, res: Response) {
    await productService.delete(param(req.params.id));
    return success(res, 200, "Product deleted successfully", null);
  },
};
