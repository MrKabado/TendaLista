import type { Request, Response } from "express";
import { categoryService } from "../services/category.service.js";
import { success } from "../utils/api-response.js";

function param(value: string | string[]): string {
  return Array.isArray(value) ? value[0] : value;
}

export const categoryController = {
  async list(req: Request, res: Response) {
    const search =
      typeof req.query.search === "string" ? req.query.search : undefined;
    const categories = await categoryService.list(search);
    return success(res, 200, "Categories retrieved successfully", categories);
  },
  async get(req: Request, res: Response) {
    const category = await categoryService.get(param(req.params.id));
    return success(res, 200, "Category retrieved successfully", category);
  },
  async create(req: Request, res: Response) {
    const category = await categoryService.create(req.body);
    return success(res, 201, "Category created successfully", category);
  },
  async update(req: Request, res: Response) {
    const category = await categoryService.update(
      param(req.params.id),
      req.body,
    );
    return success(res, 200, "Category updated successfully", category);
  },
  async delete(req: Request, res: Response) {
    await categoryService.delete(param(req.params.id));
    return success(res, 200, "Category deleted successfully", null);
  },
};
