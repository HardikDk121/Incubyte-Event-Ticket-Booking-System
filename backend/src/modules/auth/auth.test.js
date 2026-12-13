import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import app from "../../app.js";
import { User } from "../../models/User.js";

describe("Auth API (POST /api/auth/register & POST /api/auth/login)", () => {
  beforeAll(async () => {
    process.env.JWT_SECRET = "test_jwt_secret_key";
    process.env.JWT_EXPIRES_IN = "1d";
    await mongoose.connect("mongodb://127.0.0.1:27017/event_booking_test?replicaSet=rs0", {
      serverSelectionTimeoutMS: 5000,
    });
  });

  beforeEach(async () => {
    await User.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  it("registers a new user and returns a JWT token without exposing password", async () => {
    const res = await request(app).post("/api/auth/register").send({
      name: "Arjun Mehta",
      email: "arjun@example.com",
      password: "Password123!",
    });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe("arjun@example.com");
    expect(res.body.user.role).toBe("USER");
    expect(res.body.user.password).toBeUndefined();
  });

  it("rejects duplicate email registration with 409", async () => {
    await request(app).post("/api/auth/register").send({
      name: "Arjun Mehta",
      email: "arjun@example.com",
      password: "Password123!",
    });

    const res = await request(app).post("/api/auth/register").send({
      name: "Arjun Duplicate",
      email: "arjun@example.com",
      password: "Password123!",
    });

    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/already exists/i);
  });

  it("rejects names containing digits with descriptive message", async () => {
    const res = await request(app).post("/api/auth/register").send({
      name: "Alex123",
      email: "alex@example.com",
      password: "Password123!",
    });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/Full name must contain only letters/i);
  });

  it("rejects weak passwords without uppercase, lowercase, digit, and special char with criteria message", async () => {
    const res = await request(app).post("/api/auth/register").send({
      name: "Alex Morgan",
      email: "alex@example.com",
      password: "password123",
    });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/Password must be at least 8 characters/i);
  });

  it("rejects malformed email addresses with descriptive message", async () => {
    const res = await request(app).post("/api/auth/register").send({
      name: "Alex Morgan",
      email: "alex@invalid",
      password: "Password123!",
    });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/Please enter a valid email address/i);
  });

  it("logs in a registered user and returns a valid JWT token", async () => {
    await request(app).post("/api/auth/register").send({
      name: "Priya Shah",
      email: "priya@example.com",
      password: "Password123!",
      role: "ADMIN",
    });

    const res = await request(app).post("/api/auth/login").send({
      email: "priya@example.com",
      password: "Password123!",
    });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.role).toBe("ADMIN");
    expect(res.body.user.password).toBeUndefined();
  });

  it("rejects login with wrong password with 401", async () => {
    await request(app).post("/api/auth/register").send({
      name: "Priya Shah",
      email: "priya@example.com",
      password: "Password123!",
    });

    const res = await request(app).post("/api/auth/login").send({
      email: "priya@example.com",
      password: "WrongPassword1!",
    });

    expect(res.status).toBe(401);
  });
});
