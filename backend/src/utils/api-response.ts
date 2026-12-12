import type { Response } from "express";

export function success<T>(
  res: Response,
  status: number,
  message: string,
  data: T,
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  },
) {
  return res.status(status).json({
    success: true,
    message,
    data,
    ...(pagination ? { pagination } : {}),
  });
}
