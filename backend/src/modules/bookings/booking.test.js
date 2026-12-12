import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import app from "../../app.js";
import { User } from "../../models/User.js";
import { Event } from "../../models/Event.js";
import { Booking } from "../../models/Booking.js";

describe("Bookings & Seat Inventory API (Milestone 3)", () => {
  let adminToken;
  let user1Token;
  let user2Token;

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
    await Booking.deleteMany({});

    const adminRes = await request(app).post("/api/auth/register").send({
      name: "Admin User",
      email: "admin@eventpass.com",
      password: "Password123!",
      role: "ADMIN",
    });
    adminToken = adminRes.body.token;

    const u1Res = await request(app).post("/api/auth/register").send({
      name: "User One",
      email: "user1@eventpass.com",
      password: "Password123!",
      role: "USER",
    });
    user1Token = u1Res.body.token;

    const u2Res = await request(app).post("/api/auth/register").send({
      name: "User Two",
      email: "user2@eventpass.com",
      password: "Password123!",
      role: "USER",
    });
    user2Token = u2Res.body.token;
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  it("books tickets atomically, stores totalPrice at booking time, and decrements availableSeats", async () => {
    const event = await Event.create({
      eventCode: "EVT-501",
      name: "Rock Arena Live",
      venue: "DY Patil Stadium, Mumbai",
      category: "Music",
      dateTime: new Date("2027-11-20T19:00:00.000Z"),
      ticketPrice: 800,
      availableSeats: 10,
    });

    const res = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set("Authorization", `Bearer ${user1Token}`)
      .send({ tickets: 3 });

    expect(res.status).toBe(201);
    expect(res.body.tickets).toBe(3);
    expect(res.body.totalPrice).toBe(2400);
    expect(res.body.status).toBe("CONFIRMED");

    const updatedEvent = await Event.findById(event._id);
    expect(updatedEvent.availableSeats).toBe(7);
  });

  it("rejects invalid ticket counts (< 1, decimal, or > availableSeats) without changing seats", async () => {
    const event = await Event.create({
      eventCode: "EVT-502",
      name: "Jazz Evening",
      venue: "BlueFrog, Bengaluru",
      category: "Music",
      dateTime: new Date("2027-11-25T20:00:00.000Z"),
      ticketPrice: 500,
      availableSeats: 4,
    });

    const zeroRes = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set("Authorization", `Bearer ${user1Token}`)
      .send({ tickets: 0 });
    expect(zeroRes.status).toBe(400);

    const floatRes = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set("Authorization", `Bearer ${user1Token}`)
      .send({ tickets: 1.5 });
    expect(floatRes.status).toBe(400);

    const overRes = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set("Authorization", `Bearer ${user1Token}`)
      .send({ tickets: 5 });
    expect(overRes.status).toBe(400);

    const unchangedEvent = await Event.findById(event._id);
    expect(unchangedEvent.availableSeats).toBe(4);
  });

  it("rejects booking an event whose dateTime has already passed", async () => {
    const pastEvent = await Event.create({
      eventCode: "EVT-503",
      name: "Past Marathon",
      venue: "Marine Drive, Mumbai",
      category: "Sports",
      dateTime: new Date("2024-05-10T06:00:00.000Z"),
      ticketPrice: 600,
      availableSeats: 20,
    });

    const res = await request(app)
      .post(`/api/events/${pastEvent._id}/book`)
      .set("Authorization", `Bearer ${user1Token}`)
      .send({ tickets: 1 });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/past|started/i);
  });

  it("prevents overbooking when two users book simultaneously via atomic transactions", async () => {
    const event = await Event.create({
      eventCode: "EVT-504",
      name: "Limited VIP Screening",
      venue: "PVR Director's Cut, Delhi",
      category: "Arts",
      dateTime: new Date("2027-12-01T18:00:00.000Z"),
      ticketPrice: 1500,
      availableSeats: 4,
    });

    const [res1, res2] = await Promise.all([
      request(app)
        .post(`/api/events/${event._id}/book`)
        .set("Authorization", `Bearer ${user1Token}`)
        .send({ tickets: 3 }),
      request(app)
        .post(`/api/events/${event._id}/book`)
        .set("Authorization", `Bearer ${user2Token}`)
        .send({ tickets: 3 }),
    ]);

    const statuses = [res1.status, res2.status].sort();
    expect(statuses).toEqual([201, 400]);

    const finalEvent = await Event.findById(event._id);
    expect(finalEvent.availableSeats).toBe(1);
  });

  it("allows ADMIN to add seats atomically and blocks regular USER with 403", async () => {
    const event = await Event.create({
      eventCode: "EVT-505",
      name: "Tech Keynote",
      venue: "HICC, Hyderabad",
      category: "Tech",
      dateTime: new Date("2027-12-10T10:00:00.000Z"),
      ticketPrice: 1000,
      availableSeats: 15,
    });

    const forbiddenRes = await request(app)
      .post(`/api/events/${event._id}/add-seats`)
      .set("Authorization", `Bearer ${user1Token}`)
      .send({ seats: 50 });
    expect(forbiddenRes.status).toBe(403);

    const adminRes = await request(app)
      .post(`/api/events/${event._id}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: 50 });
    expect(adminRes.status).toBe(200);
    expect(adminRes.body.availableSeats).toBe(65);
  });
});

describe("User Bookings & Atomic Cancellation API (Milestone 4)", () => {
  let adminToken;
  let user1Token;
  let user2Token;

  beforeAll(async () => {
    process.env.JWT_SECRET = "test_jwt_secret_key";
    process.env.JWT_EXPIRES_IN = "1d";
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect("mongodb://127.0.0.1:27017/event_booking_test?replicaSet=rs0", {
        serverSelectionTimeoutMS: 5000,
      });
    }
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await Event.deleteMany({});
    await Booking.deleteMany({});

    const adminRes = await request(app).post("/api/auth/register").send({
      name: "Admin User",
      email: "admin@eventpass.com",
      password: "Password123!",
      role: "ADMIN",
    });
    adminToken = adminRes.body.token;

    const u1Res = await request(app).post("/api/auth/register").send({
      name: "User One",
      email: "user1@eventpass.com",
      password: "Password123!",
      role: "USER",
    });
    user1Token = u1Res.body.token;

    const u2Res = await request(app).post("/api/auth/register").send({
      name: "User Two",
      email: "user2@eventpass.com",
      password: "Password123!",
      role: "USER",
    });
    user2Token = u2Res.body.token;
  });

  it("returns only the logged-in user's bookings with populated event details and preserved booking-time price", async () => {
    const event = await Event.create({
      eventCode: "EVT-601",
      name: "Symphony Gala",
      venue: "NCPA, Mumbai",
      category: "Music",
      dateTime: new Date("2027-11-30T19:30:00.000Z"),
      ticketPrice: 1000,
      availableSeats: 20,
    });

    await request(app)
      .post(`/api/events/${event._id}/book`)
      .set("Authorization", `Bearer ${user1Token}`)
      .send({ tickets: 2 });

    await request(app)
      .post(`/api/events/${event._id}/book`)
      .set("Authorization", `Bearer ${user2Token}`)
      .send({ tickets: 1 });

    // Admin increases ticket price after booking
    await request(app)
      .put(`/api/events/${event._id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ ticketPrice: 2500 });

    const res = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${user1Token}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].tickets).toBe(2);
    expect(res.body[0].totalPrice).toBe(2000);
    expect(res.body[0].status).toBe("CONFIRMED");
    expect(res.body[0].eventId.eventCode).toBe("EVT-601");
  });

  it("cancels an upcoming booking atomically, restores seats, and rejects double cancellation", async () => {
    const event = await Event.create({
      eventCode: "EVT-602",
      name: "Standup Special",
      venue: "The Habitat, Mumbai",
      category: "Comedy",
      dateTime: new Date("2027-12-15T20:00:00.000Z"),
      ticketPrice: 600,
      availableSeats: 10,
    });

    const bookRes = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set("Authorization", `Bearer ${user1Token}`)
      .send({ tickets: 4 });

    const bookingId = bookRes.body._id;

    // First cancel succeeds and restores 4 seats (6 -> 10)
    const cancelRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${user1Token}`);

    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.status).toBe("CANCELLED");

    const restoredEvent = await Event.findById(event._id);
    expect(restoredEvent.availableSeats).toBe(10);

    // Second cancel is rejected with 400 and seats stay 10
    const doubleCancelRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${user1Token}`);

    expect(doubleCancelRes.status).toBe(400);
    expect(doubleCancelRes.body.message).toMatch(/already cancelled/i);

    const unchangedEvent = await Event.findById(event._id);
    expect(unchangedEvent.availableSeats).toBe(10);
  });

  it("forbids cancelling another user's booking with 403", async () => {
    const event = await Event.create({
      eventCode: "EVT-603",
      name: "Indie Fest",
      venue: "Bengaluru",
      category: "Music",
      dateTime: new Date("2027-12-20T18:00:00.000Z"),
      ticketPrice: 900,
      availableSeats: 12,
    });

    const bookRes = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set("Authorization", `Bearer ${user1Token}`)
      .send({ tickets: 2 });

    const cancelByOther = await request(app)
      .post(`/api/bookings/${bookRes.body._id}/cancel`)
      .set("Authorization", `Bearer ${user2Token}`);

    expect(cancelByOther.status).toBe(403);

    const eventAfter = await Event.findById(event._id);
    expect(eventAfter.availableSeats).toBe(10);
  });

  it("rejects cancelling a booking after the event has already started", async () => {
    const event = await Event.create({
      eventCode: "EVT-604",
      name: "Started Conference",
      venue: "HICC, Hyderabad",
      category: "Tech",
      dateTime: new Date("2027-12-25T10:00:00.000Z"),
      ticketPrice: 1200,
      availableSeats: 15,
    });

    const bookRes = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set("Authorization", `Bearer ${user1Token}`)
      .send({ tickets: 2 });

    // Simulate event start time passing
    await Event.findByIdAndUpdate(event._id, {
      dateTime: new Date("2024-01-01T10:00:00.000Z"),
    });

    const lateCancel = await request(app)
      .post(`/api/bookings/${bookRes.body._id}/cancel`)
      .set("Authorization", `Bearer ${user1Token}`);

    expect(lateCancel.status).toBe(400);
    expect(lateCancel.body.message).toMatch(/started|past/i);
  });
});
