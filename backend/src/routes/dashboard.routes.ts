import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { dashboardSummary } from "../controllers/dashboard.controller.js";
import { asyncHandler } from "../utils/async-handler.js";

export const dashboardRoutes = Router();

dashboardRoutes.get("/summary", authenticate, asyncHandler(dashboardSummary));
