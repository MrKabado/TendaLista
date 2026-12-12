import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "../src/generated/prisma/client.js";

function getSeedConfig() {
  const databaseUrl = process.env.DATABASE_URL;
  const name = process.env.ADMIN_NAME;
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!databaseUrl) throw new Error("DATABASE_URL is required");
  if (!name || !email || !password) {
    throw new Error("ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD are required");
  }
  if (password.length < 8) {
    throw new Error("ADMIN_PASSWORD must be at least 8 characters");
  }
  return { databaseUrl, name, email, password };
}

const seedConfig = getSeedConfig();

const adapter = new PrismaNeon({ connectionString: seedConfig.databaseUrl });
const prisma = new PrismaClient({ adapter });

async function main() {
  const existing = await prisma.user.findUnique({
    where: { email: seedConfig.email },
  });
  const updateExisting = process.argv.includes("--update-existing");

  if (existing && !updateExisting) {
    console.log(
      "Administrator already exists; no changes made. Use --update-existing to deliberately sync credentials.",
    );
    return;
  }

  const passwordHash = await bcrypt.hash(seedConfig.password, 12);
  if (existing) {
    await prisma.user.update({
      where: { email: seedConfig.email },
      data: { name: seedConfig.name, password: passwordHash, role: "ADMIN" },
    });
    console.log("Administrator credentials updated");
    return;
  }

  await prisma.user.create({
    data: {
      name: seedConfig.name,
      email: seedConfig.email,
      password: passwordHash,
      role: "ADMIN",
    },
  });
  console.log("Administrator created");
}

async function run() {
  try {
    await main();
  } catch (error) {
    const errorName = error instanceof Error ? error.name : "UnknownError";
    console.error(
      `Administrator setup failed (${errorName}). Verify required environment variables and database connectivity.`,
    );
    process.exitCode = 1;
  } finally {
    try {
      await prisma.$disconnect();
    } catch {
      console.error("Database client did not disconnect cleanly.");
      process.exitCode = 1;
    }
  }
}

void run();
