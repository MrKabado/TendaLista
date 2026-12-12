import "dotenv/config";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import app from "../app.js";
import { prisma } from "../config/database.js";

describe("TendaLista business rules", () => {
  let token: string;
  let categoryId: string;
  let productId: string;
  const suffix = Date.now();

  beforeAll(async () => {
    const login = await request(app).post("/api/auth/login").send({
      email: "ignored@example.com",
      password: process.env.ADMIN_PASSWORD,
    });
    expect(login.status).toBe(200);
    token = login.body.data.token;
  });

  afterAll(async () => {
    if (productId)
      await prisma.product.deleteMany({ where: { id: productId } });
    if (categoryId)
      await prisma.category.deleteMany({ where: { id: categoryId } });
    await prisma.$disconnect();
  });

  it("reports healthy only when the database is reachable", async () => {
    const health = await request(app).get("/api/health");
    expect(health.status).toBe(200);
    expect(health.body.message).toBe("TendaLista API is healthy");
  });

  it("creates a category and rejects unsupported stickers", async () => {
    const invalid = await request(app)
      .post("/api/categories")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: `Invalid ${suffix}`, sticker: "external-url" });
    expect(invalid.status).toBe(422);

    const created = await request(app)
      .post("/api/categories")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: `Test Category ${suffix}`,
        description: "Integration test",
        sticker: "snacks",
      });
    expect(created.status).toBe(201);
    categoryId = created.body.data.id;
  });

  it("creates a product and moves old price to previousPrice", async () => {
    const created = await request(app)
      .post("/api/products")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: `Test Product ${suffix}`,
        categoryId,
        currentPrice: "10.50",
        isAvailable: true,
      });
    expect(created.status).toBe(201);
    productId = created.body.data.id;

    const changed = await request(app)
      .patch(`/api/products/${productId}/price`)
      .set("Authorization", `Bearer ${token}`)
      .send({ currentPrice: "12.75" });
    expect(changed.status).toBe(200);
    expect(changed.body.data.previousPrice).toBe("10.5");
    expect(changed.body.data.currentPrice).toBe("12.75");
  });

  it("does not change previousPrice for an unchanged price", async () => {
    const unchanged = await request(app)
      .patch(`/api/products/${productId}/price`)
      .set("Authorization", `Bearer ${token}`)
      .send({ currentPrice: "12.75" });
    expect(unchanged.status).toBe(200);
    expect(unchanged.body.data.previousPrice).toBe("10.5");
  });

  it("includes unavailable products in unfiltered listings", async () => {
    const unavailable = await request(app)
      .patch(`/api/products/${productId}/availability`)
      .set("Authorization", `Bearer ${token}`)
      .send({ isAvailable: false });
    expect(unavailable.status).toBe(200);

    const allProducts = await request(app)
      .get("/api/products")
      .query({ search: `Test Product ${suffix}` });
    expect(allProducts.status).toBe(200);
    expect(allProducts.body.data).toHaveLength(1);
    expect(allProducts.body.data[0].isAvailable).toBe(false);

    const availableProducts = await request(app)
      .get("/api/products")
      .query({ search: `Test Product ${suffix}`, isAvailable: "true" });
    expect(availableProducts.body.data).toHaveLength(0);
  });

  it("prevents deletion of a category with products", async () => {
    const deleted = await request(app)
      .delete(`/api/categories/${categoryId}`)
      .set("Authorization", `Bearer ${token}`);
    expect(deleted.status).toBe(409);
  });

  it("revokes the token on logout", async () => {
    const logout = await request(app)
      .post("/api/auth/logout")
      .set("Authorization", `Bearer ${token}`);
    expect(logout.status).toBe(200);

    const rejected = await request(app)
      .get("/api/dashboard/summary")
      .set("Authorization", `Bearer ${token}`);
    expect(rejected.status).toBe(401);
  });

  it("rate-limits repeated invalid login requests", async () => {
    let response;
    for (let attempt = 0; attempt < 11; attempt += 1) {
      response = await request(app).post("/api/auth/login").send({});
    }
    expect(response?.status).toBe(429);
  });
});
