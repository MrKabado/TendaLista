import { Router } from "express";
import { productController } from "../controllers/product.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  availabilityUpdateSchema,
  priceUpdateSchema,
  productCreateSchema,
  productUpdateSchema,
} from "../validators/product.validator.js";
import { asyncHandler } from "../utils/async-handler.js";

export const productRoutes = Router();

productRoutes.get("/version", asyncHandler(productController.version));
productRoutes.get("/", asyncHandler(productController.list));
productRoutes.get(
  "/item/:itemNumber",
  asyncHandler(productController.getByItemNumber),
);
productRoutes.get("/:id", asyncHandler(productController.get));
productRoutes.post(
  "/",
  authenticate,
  validate(productCreateSchema),
  asyncHandler(productController.create),
);
productRoutes.put(
  "/:id",
  authenticate,
  validate(productUpdateSchema),
  asyncHandler(productController.update),
);
productRoutes.patch(
  "/:id/price",
  authenticate,
  validate(priceUpdateSchema),
  asyncHandler(productController.updatePrice),
);
productRoutes.patch(
  "/:id/availability",
  authenticate,
  validate(availabilityUpdateSchema),
  asyncHandler(productController.updateAvailability),
);
productRoutes.delete(
  "/:id",
  authenticate,
  asyncHandler(productController.delete),
);
