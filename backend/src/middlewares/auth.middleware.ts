import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { prisma } from "../config/database.js";
import { HttpError } from "./error.middleware.js";

export interface AuthRequest extends Request {
  user?: { id: string; email: string; role: "ADMIN"; jti: string };
}

export async function authenticate(
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    throw new HttpError(401, "Authentication required");
  }
  let payload: jwt.JwtPayload;
  try {
    const verified = jwt.verify(header.slice(7), env.JWT_SECRET);
    if (typeof verified === "string") throw new Error("Invalid token payload");
    payload = verified;
  } catch {
    throw new HttpError(401, "Invalid or expired token");
  }

  if (
    typeof payload.id !== "string" ||
    typeof payload.email !== "string" ||
    payload.role !== "ADMIN" ||
    typeof payload.jti !== "string"
  ) {
    throw new HttpError(401, "Invalid or expired token");
  }

  const revoked = await prisma.revokedToken.findUnique({
    where: { jti: payload.jti },
  });
  if (revoked) throw new HttpError(401, "Invalid or expired token");

  req.user = {
    id: payload.id,
    email: payload.email,
    role: "ADMIN",
    jti: payload.jti,
  };
  next();
}
