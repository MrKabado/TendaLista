import type { Request, Response } from "express";
import { dashboardService } from "../services/dashboard.service.js";
import { success } from "../utils/api-response.js";

export async function dashboardSummary(_req: Request, res: Response) {
  const summary = await dashboardService.summary();
  return success(res, 200, "Dashboard summary retrieved successfully", summary);
}
