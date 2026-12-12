import type { Request, Response } from "express";
import { settingsService } from "../services/settings.service.js";
import { success } from "../utils/api-response.js";

const defaultSettings = {
  id: 1,
  storeName: "TendaLista Store",
  description: "",
  contactNumber: null,
  address: null,
};

export const settingsController = {
  async get(_req: Request, res: Response) {
    const settings = await settingsService.get();
    return success(
      res,
      200,
      "Store settings retrieved successfully",
      settings ?? defaultSettings,
    );
  },
  async update(req: Request, res: Response) {
    const settings = await settingsService.update(req.body);
    return success(res, 200, "Store settings updated successfully", settings);
  },
};
