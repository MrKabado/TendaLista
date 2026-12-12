import { Router } from "express";
import { authController } from "../controllers/auth.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { loginSchema } from "../validators/auth.validator.js";
import { asyncHandler } from "../utils/async-handler.js";
import { loginRateLimit } from "../middlewares/login-rate-limit.middleware.js";

export const authRoutes = Router();

authRoutes.post(
  "/login",
  loginRateLimit,
  validate(loginSchema),
  asyncHandler(authController.login),
);
authRoutes.get("/me", authenticate, asyncHandler(authController.me));
authRoutes.post("/logout", authenticate, asyncHandler(authController.logout));
