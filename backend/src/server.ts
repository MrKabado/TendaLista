import app from "./app.js";
import { env } from "./config/env.js";
import { prisma } from "./config/database.js";

const server = app.listen(env.PORT, "0.0.0.0", () => {
  console.log(`TendaLista API listening on port ${env.PORT}`);
});

server.on("error", (error: NodeJS.ErrnoException) => {
  console.error(`HTTP server failed${error.code ? ` (${error.code})` : ""}.`);
  process.exitCode = 1;
});

let shuttingDown = false;
function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  const shutdownTimeout = setTimeout(() => {
    console.error("Graceful shutdown timed out.");
    process.exit(1);
  }, 10_000);
  shutdownTimeout.unref();

  server.close(async (error) => {
    if (error) {
      console.error("HTTP server did not close cleanly.");
      process.exitCode = 1;
    }
    try {
      await prisma.$disconnect();
    } catch {
      console.error("Database client did not disconnect cleanly.");
      process.exitCode = 1;
    } finally {
      clearTimeout(shutdownTimeout);
    }
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
