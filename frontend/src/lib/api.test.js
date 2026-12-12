import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  apiRequest,
  loginUser,
  registerUser,
  fetchEvents,
  searchEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  addEventSeats,
  bookEventTickets,
  fetchMyBookings,
  cancelBooking,
  STORAGE_KEYS,
} from "./api";

describe("API Client (src/lib/api.js)", () => {
  const mockFetch = vi.fn();

  beforeEach(() => {
    localStorage.clear();
    mockFetch.mockReset();
    vi.stubGlobal("fetch", mockFetch);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("attaches Authorization Bearer token from localStorage when available", async () => {
    localStorage.setItem(STORAGE_KEYS.TOKEN, "jwt-secret-token");
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => [{ _id: "evt-1", name: "Concert" }],
    });

    const data = await fetchEvents();

    expect(mockFetch).toHaveBeenCalledTimes(1);
    const [url, options] = mockFetch.mock.calls[0];
    expect(url).toBe("http://localhost:5000/api/events");
    expect(options.headers.Authorization).toBe("Bearer jwt-secret-token");
    expect(data).toEqual([{ _id: "evt-1", name: "Concert" }]);
  });

  it("throws backend error message when response is not ok", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 409,
      json: async () => ({ message: "Event code 'EVT-101' already exists" }),
    });

    await expect(
      createEvent({ eventCode: "EVT-101", name: "Duplicate" })
    ).rejects.toThrow("Event code 'EVT-101' already exists");
  });

  it("builds search query params cleanly and omits empty values", async () => {
    localStorage.setItem(STORAGE_KEYS.TOKEN, "token-123");
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => [],
    });

    await searchEvents({
      name: "Sunburn",
      category: "All",
      venue: "Mumbai",
      minPrice: "",
      maxPrice: 1500,
    });

    const [url] = mockFetch.mock.calls[0];
    expect(url).toContain("http://localhost:5000/api/events/search?");
    expect(url).toContain("name=Sunburn");
    expect(url).toContain("venue=Mumbai");
    expect(url).toContain("maxPrice=1500");
    expect(url).not.toContain("category=");
    expect(url).not.toContain("minPrice=");
  });

  it("exposes auth, event admin, and booking endpoint helpers", async () => {
    localStorage.setItem(STORAGE_KEYS.TOKEN, "token-xyz");
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ok: true }),
    });

    await loginUser({ email: "a@b.com", password: "secret" });
    await registerUser({ name: "A", email: "a@b.com", password: "secret", role: "USER" });
    await updateEvent("evt-1", { ticketPrice: 999 });
    await deleteEvent("evt-1");
    await addEventSeats("evt-1", 50);
    await bookEventTickets("evt-1", 2);
    await fetchMyBookings();
    await cancelBooking("bk-1");

    const calledUrls = mockFetch.mock.calls.map(([u, opts]) => `${opts.method || "GET"} ${u}`);
    expect(calledUrls).toEqual([
      "POST http://localhost:5000/api/auth/login",
      "POST http://localhost:5000/api/auth/register",
      "PUT http://localhost:5000/api/events/evt-1",
      "DELETE http://localhost:5000/api/events/evt-1",
      "POST http://localhost:5000/api/events/evt-1/add-seats",
      "POST http://localhost:5000/api/events/evt-1/book",
      "GET http://localhost:5000/api/bookings/me",
      "POST http://localhost:5000/api/bookings/bk-1/cancel",
    ]);
  });
});
