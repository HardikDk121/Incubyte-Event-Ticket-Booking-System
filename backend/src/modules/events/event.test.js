import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import app from "../../app.js";
import { User } from "../../models/User.js";
import { Event } from "../../models/Event.js";

describe("Events API (/api/events)", () => {
  let adminToken;
  let userToken;

  beforeAll(async () => {
    process.env.JWT_SECRET = "test_jwt_secret_key";
    process.env.JWT_EXPIRES_IN = "1d";
    await mongoose.connect("mongodb://127.0.0.1:27017/event_booking_test?replicaSet=rs0", {
      serverSelectionTimeoutMS: 5000,
    });
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await Event.deleteMany({});

    const adminRes = await request(app).post("/api/auth/register").send({
      name: "Admin User",
      email: "admin@eventpass.com",
      password: "Password123!",
      role: "ADMIN",
    });
    adminToken = adminRes.body.token;

    const userRes = await request(app).post("/api/auth/register").send({
      name: "Regular User",
      email: "user@eventpass.com",
      password: "Password123!",
      role: "USER",
    });
    userToken = userRes.body.token;
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  it("allows ADMIN to create an event and blocks non-ADMIN users with 403", async () => {
    const payload = {
      eventCode: "evt-101",
      name: "Indie Echoes Live",
      venue: "Jayamahal Palace, Bengaluru",
      category: "Music",
      dateTime: "2027-10-18T19:00:00.000Z",
      ticketPrice: 799,
      availableSeats: 50,
    };

    const userRes = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${userToken}`)
      .send(payload);
    expect(userRes.status).toBe(403);

    const adminRes = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(payload);
    expect(adminRes.status).toBe(201);
    expect(adminRes.body.eventCode).toBe("EVT-101");
    expect(adminRes.body.availableSeats).toBe(50);
  });

  it("rejects duplicate eventCode on create with 409", async () => {
    const payload = {
      eventCode: "EVT-101",
      name: "Indie Echoes Live",
      venue: "Jayamahal Palace, Bengaluru",
      category: "Music",
      dateTime: "2027-10-18T19:00:00.000Z",
      ticketPrice: 799,
      availableSeats: 50,
    };

    await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(payload);

    const dupRes = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ ...payload, eventCode: "evt-101", name: "Another Show" });

    expect(dupRes.status).toBe(409);
  });

  it("lists only upcoming events on GET /api/events", async () => {
    await Event.create([
      {
        eventCode: "EVT-PAST",
        name: "Past Event",
        venue: "Old Arena",
        category: "Sports",
        dateTime: new Date("2024-01-10T10:00:00.000Z"),
        ticketPrice: 500,
        availableSeats: 20,
      },
      {
        eventCode: "EVT-FUTURE",
        name: "Upcoming Tech Summit",
        venue: "BIEC, Bengaluru",
        category: "Tech",
        dateTime: new Date("2027-11-15T09:00:00.000Z"),
        ticketPrice: 1499,
        availableSeats: 100,
      },
    ]);

    const res = await request(app)
      .get("/api/events")
      .set("Authorization", `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].eventCode).toBe("EVT-FUTURE");
  });

  it("searches events by name, venue, category, date range, and price range", async () => {
    await Event.create([
      {
        eventCode: "EVT-201",
        name: "Sunburn Music Festival",
        venue: "DY Patil Stadium, Mumbai",
        category: "Music",
        dateTime: new Date("2027-06-10T18:00:00.000Z"),
        ticketPrice: 1200,
        availableSeats: 200,
      },
      {
        eventCode: "EVT-202",
        name: "AI & Cloud Conference",
        venue: "HICC, Hyderabad",
        category: "Tech",
        dateTime: new Date("2027-08-20T09:00:00.000Z"),
        ticketPrice: 3500,
        availableSeats: 80,
      },
    ]);

    const res = await request(app)
      .get("/api/events/search")
      .set("Authorization", `Bearer ${userToken}`)
      .query({
        name: "sunburn",
        venue: "Mumbai",
        category: "Music",
        startDate: "2027-06-01T00:00:00.000Z",
        endDate: "2027-06-30T23:59:59.000Z",
        minPrice: 1000,
        maxPrice: 1500,
      });

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].eventCode).toBe("EVT-201");
  });

  it("updates an event on PUT /api/events/:id, enforces unique eventCode, and deletes on DELETE /api/events/:id", async () => {
    const [evt1, evt2] = await Event.create([
      {
        eventCode: "EVT-301",
        name: "Comedy Night",
        venue: "The Habitat, Mumbai",
        category: "Comedy",
        dateTime: new Date("2027-09-05T20:00:00.000Z"),
        ticketPrice: 599,
        availableSeats: 40,
      },
      {
        eventCode: "EVT-302",
        name: "Art Workshop",
        venue: "Indiranagar, Bengaluru",
        category: "Arts",
        dateTime: new Date("2027-09-12T14:00:00.000Z"),
        ticketPrice: 999,
        availableSeats: 25,
      },
    ]);

    const dupUpdate = await request(app)
      .put(`/api/events/${evt2._id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ eventCode: "EVT-301" });
    expect(dupUpdate.status).toBe(409);

    const okUpdate = await request(app)
      .put(`/api/events/${evt2._id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ ticketPrice: 1199, name: "Advanced Art Workshop" });
    expect(okUpdate.status).toBe(200);
    expect(okUpdate.body.ticketPrice).toBe(1199);

    const delRes = await request(app)
      .delete(`/api/events/${evt1._id}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(delRes.status).toBe(200);

    const remaining = await Event.findById(evt1._id);
    expect(remaining).toBeNull();
  });
});
