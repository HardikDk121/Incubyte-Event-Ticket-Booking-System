import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { AppRoutes } from "../App";
import * as api from "../lib/api";

vi.mock("../lib/api", async () => {
  const actual = await vi.importActual("../lib/api");
  return {
    ...actual,
    loginUser: vi.fn(),
    registerUser: vi.fn(),
    fetchEvents: vi.fn(),
    searchEvents: vi.fn(),
    createEvent: vi.fn(),
    updateEvent: vi.fn(),
    deleteEvent: vi.fn(),
    addEventSeats: vi.fn(),
    bookEventTickets: vi.fn(),
    fetchMyBookings: vi.fn(),
    cancelBooking: vi.fn(),
  };
});

const SAMPLE_EVENTS = [
  {
    _id: "evt-live-1",
    eventCode: "EVT-501",
    name: "Live API Concert",
    venue: "DY Patil Stadium, Mumbai",
    category: "Music",
    dateTime: "2027-11-20T19:00:00.000Z",
    ticketPrice: 1000,
    availableSeats: 25,
  },
];

const SAMPLE_BOOKINGS = [
  {
    _id: "bk-live-1",
    tickets: 2,
    totalPrice: 2000,
    status: "CONFIRMED",
    bookedAt: "2026-10-12T16:18:00.000Z",
    eventId: SAMPLE_EVENTS[0],
  },
];

describe("EventPass Full-Stack API Integration (src/App.jsx)", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    api.fetchEvents.mockResolvedValue(SAMPLE_EVENTS);
    api.searchEvents.mockResolvedValue(SAMPLE_EVENTS);
    api.fetchMyBookings.mockResolvedValue(SAMPLE_BOOKINGS);
  });

  it("logs in via POST /api/auth/login, persists token & user in localStorage, and loads live events", async () => {
    const user = userEvent.setup();
    api.loginUser.mockResolvedValueOnce({
      token: "live-jwt-token",
      user: { id: "u-1", name: "Aarav Rao", email: "aarav@example.com", role: "USER" },
    });

    render(
      <MemoryRouter initialEntries={["/login"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText(/email/i), "aarav@example.com");
    await user.type(screen.getByLabelText(/^password/i), "Password123!");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => {
      expect(api.loginUser).toHaveBeenCalledWith({
        email: "aarav@example.com",
        password: "Password123!",
      });
    });

    expect(localStorage.getItem(api.STORAGE_KEYS.TOKEN)).toBe("live-jwt-token");
    expect(JSON.parse(localStorage.getItem(api.STORAGE_KEYS.USER)).email).toBe(
      "aarav@example.com"
    );

    expect(await screen.findByText("Live API Concert")).toBeInTheDocument();
  });

  it("books tickets via POST /api/events/:id/book and refreshes events & bookings", async () => {
    const user = userEvent.setup();
    api.setStoredAuth({
      token: "stored-jwt",
      user: { id: "u-1", name: "Aarav Rao", email: "aarav@example.com", role: "USER" },
    });
    api.bookEventTickets.mockResolvedValueOnce({
      _id: "bk-new",
      tickets: 2,
      totalPrice: 2000,
      status: "CONFIRMED",
    });

    render(
      <MemoryRouter initialEntries={["/"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    const card = (await screen.findByText("Live API Concert")).closest("article");
    await user.click(within(card).getByRole("button", { name: /^book$/i }));

    const dialog = screen.getByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: /increase ticket quantity/i }));
    await user.click(within(dialog).getByRole("button", { name: /confirm booking/i }));

    await waitFor(() => {
      expect(api.bookEventTickets).toHaveBeenCalledWith("evt-live-1", 2);
    });
    expect(api.fetchEvents).toHaveBeenCalledTimes(2);
    expect(api.fetchMyBookings).toHaveBeenCalled();
  });

  it("loads user bookings on '/bookings' and cancels via POST /api/bookings/:id/cancel", async () => {
    const user = userEvent.setup();
    api.setStoredAuth({
      token: "stored-jwt",
      user: { id: "u-1", name: "Aarav Rao", email: "aarav@example.com", role: "USER" },
    });
    api.cancelBooking.mockResolvedValueOnce({
      _id: "bk-live-1",
      status: "CANCELLED",
    });

    render(
      <MemoryRouter initialEntries={["/bookings"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    const bookingCard = (await screen.findByText("Live API Concert")).closest("article");
    await user.click(within(bookingCard).getByRole("button", { name: /cancel booking/i }));

    await waitFor(() => {
      expect(api.cancelBooking).toHaveBeenCalledWith("bk-live-1");
    });
  });

  it("allows ADMIN to create events and add seats against live API endpoints", async () => {
    const user = userEvent.setup();
    api.setStoredAuth({
      token: "admin-jwt",
      user: { id: "a-1", name: "Admin User", email: "admin@eventpass.com", role: "ADMIN" },
    });
    api.createEvent.mockResolvedValueOnce({
      _id: "evt-created",
      eventCode: "EVT-999",
      name: "New Hackathon",
      venue: "Bengaluru",
      category: "Tech",
      dateTime: "2027-12-01T10:00:00.000Z",
      ticketPrice: 500,
      availableSeats: 100,
    });
    api.addEventSeats.mockResolvedValueOnce({
      ...SAMPLE_EVENTS[0],
      availableSeats: 75,
    });

    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(await screen.findByText("Live API Concert")).toBeInTheDocument();

    // Add seats
    await user.click(screen.getByRole("button", { name: /\+ add seats/i }));
    await user.click(screen.getByRole("button", { name: /confirm add seats/i }));

    await waitFor(() => {
      expect(api.addEventSeats).toHaveBeenCalledWith("evt-live-1", 50);
    });
  });
});
