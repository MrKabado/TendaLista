import type { Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import type { AuthRequest } from "../middlewares/auth.middleware.js";
import { authService } from "../services/auth.service.js";
import { success } from "../utils/api-response.js";

export const authController = {
  async login(req: AuthRequest, res: Response) {
    const result = await authService.login(req.body.password);
    return success(res, 200, "Login successful", result);
  },
  async me(req: AuthRequest, res: Response) {
    const admin = await authService.getCurrent(req.user!.id);
    return success(res, 200, "Authenticated administrator retrieved", admin);
  },
  async logout(req: AuthRequest, res: Response) {
    const header = req.headers.authorization;
    if (header?.startsWith("Bearer ")) {
      const payload = jwt.verify(header.slice(7), env.JWT_SECRET);
      if (typeof payload !== "string" && payload.jti && payload.exp) {
        await authService.revoke(String(payload.jti), Number(payload.exp));
      }
    }
    return success(res, 200, "Logged out successfully", null);
  },
};
