import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import { prisma } from "../config/database.js";
import { env } from "../config/env.js";
import { HttpError } from "../middlewares/error.middleware.js";

export const authService = {
  async login(password: string) {
    const user = await prisma.user.findUnique({
      where: { email: env.ADMIN_EMAIL },
    });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new HttpError(401, "Invalid password");
    }
    const jti = randomUUID();
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, jti },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"] },
    );
    return {
      token,
      admin: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  },

  async getCurrent(id: string) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw new HttpError(404, "Administrator not found");
    return { id: user.id, name: user.name, email: user.email, role: user.role };
  },

  async revoke(jti: string, expiresAt: number) {
    await prisma.revokedToken.upsert({
      where: { jti },
      create: { jti, expiresAt: new Date(expiresAt * 1000) },
      update: { expiresAt: new Date(expiresAt * 1000) },
    });
    await prisma.revokedToken.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });
  },
};
