import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env.js";
import { authRoutes } from "./routes/auth.routes.js";
import { categoryRoutes } from "./routes/category.routes.js";
import { productRoutes } from "./routes/product.routes.js";
import { settingsRoutes } from "./routes/settings.routes.js";
import { dashboardRoutes } from "./routes/dashboard.routes.js";
import { errorMiddleware, notFound } from "./middlewares/error.middleware.js";
import { asyncHandler } from "./utils/async-handler.js";
import { prisma } from "./config/database.js";

const app = express();
app.set("trust proxy", env.NODE_ENV === "production" ? 1 : false);

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        callback(null, true);
        return;
      }
      const allowedOrigins = env.FRONTEND_ORIGIN.split(",")
        .map((value) => value.trim())
        .filter(Boolean);
      callback(null, allowedOrigins.includes(origin));
    },
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: false,
  }),
);
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: false, limit: "100kb" }));

app.get(
  "/api/health",
  asyncHandler(async (_req, res) => {
    await prisma.$queryRaw`SELECT 1`;
    return res.json({
      success: true,
      message: "TendaLista API is healthy",
      data: null,
    });
  }),
);

app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use(notFound);
app.use(errorMiddleware);

export default app;
