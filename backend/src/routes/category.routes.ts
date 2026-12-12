import { Router } from "express";
import { categoryController } from "../controllers/category.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  categoryCreateSchema,
  categoryUpdateSchema,
} from "../validators/category.validator.js";
import { asyncHandler } from "../utils/async-handler.js";

export const categoryRoutes = Router();

categoryRoutes.get("/", asyncHandler(categoryController.list));
categoryRoutes.get("/:id", asyncHandler(categoryController.get));
categoryRoutes.post(
  "/",
  authenticate,
  validate(categoryCreateSchema),
  asyncHandler(categoryController.create),
);
categoryRoutes.put(
  "/:id",
  authenticate,
  validate(categoryUpdateSchema),
  asyncHandler(categoryController.update),
);
categoryRoutes.delete(
  "/:id",
  authenticate,
  asyncHandler(categoryController.delete),
);
