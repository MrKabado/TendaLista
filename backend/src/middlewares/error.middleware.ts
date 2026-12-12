import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { Prisma } from "../generated/prisma/client.js";
import { env } from "../config/env.js";

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public errors: unknown[] = [],
  ) {
    super(message);
  }
}

export function notFound(_req: Request, res: Response) {
  res
    .status(404)
    .json({ success: false, message: "Route not found", errors: [] });
}

export function errorMiddleware(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  if (error instanceof ZodError) {
    return res.status(422).json({
      success: false,
      message: "Validation failed",
      errors: error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }
  if (error instanceof HttpError) {
    return res.status(error.status).json({
      success: false,
      message: error.message,
      errors: error.errors,
    });
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "A record with the same unique value already exists",
        errors: [],
      });
    }
    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Record not found",
        errors: [],
      });
    }
  }
  if (env.NODE_ENV !== "test") {
    const errorName = error instanceof Error ? error.name : "UnknownError";
    const errorCode =
      error instanceof Prisma.PrismaClientKnownRequestError
        ? ` (${error.code})`
        : "";
    console.error(`Unhandled API error: ${errorName}${errorCode}`);
  }
  return res.status(500).json({
    success: false,
    message: "Internal server error",
    errors: [],
  });
}
