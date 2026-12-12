import "dotenv/config";
import { z } from "zod";

const envSchema = z
  .object({
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
    PORT: z.coerce.number().int().positive().default(8080),
    DATABASE_URL: z.string().min(1),
    DIRECT_URL: z.string().min(1).optional(),
    JWT_SECRET: z.string().min(32),
    JWT_EXPIRES_IN: z.string().default("8h"),
    FRONTEND_ORIGIN: z.string().default("http://localhost:9000"),
    ADMIN_NAME: z.string().optional(),
    ADMIN_EMAIL: z.string().email(),
    ADMIN_PASSWORD: z.string().min(8).optional(),
  })
  .superRefine((values, ctx) => {
    if (values.NODE_ENV !== "production") return;

    if (!values.DIRECT_URL) {
      ctx.addIssue({
        code: "custom",
        path: ["DIRECT_URL"],
        message: "is required in production for Prisma migrations",
      });
    }

    const origins = values.FRONTEND_ORIGIN.split(",")
      .map((origin) => origin.trim())
      .filter(Boolean);

    if (origins.length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["FRONTEND_ORIGIN"],
        message: "must contain at least one deployed frontend origin",
      });
      return;
    }

    for (const origin of origins) {
      let parsed: URL;
      try {
        parsed = new URL(origin);
      } catch {
        ctx.addIssue({
          code: "custom",
          path: ["FRONTEND_ORIGIN"],
          message: `contains an invalid origin: ${origin}`,
        });
        continue;
      }

      if (
        parsed.protocol !== "https:" ||
        parsed.origin !== origin ||
        ["localhost", "127.0.0.1", "::1"].includes(parsed.hostname)
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["FRONTEND_ORIGIN"],
          message: "production origins must be exact HTTPS origins",
        });
      }
    }
  });

const parsedEnv = envSchema.safeParse(process.env);
if (!parsedEnv.success) {
  const issues = parsedEnv.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("; ");
  throw new Error(`Invalid backend environment configuration: ${issues}`);
}

export const env = parsedEnv.data;
