import { Router } from "express";
import { settingsController } from "../controllers/settings.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { settingsSchema } from "../validators/settings.validator.js";
import { asyncHandler } from "../utils/async-handler.js";

export const settingsRoutes = Router();

settingsRoutes.get("/", asyncHandler(settingsController.get));
settingsRoutes.put(
  "/",
  authenticate,
  validate(settingsSchema),
  asyncHandler(settingsController.update),
);
