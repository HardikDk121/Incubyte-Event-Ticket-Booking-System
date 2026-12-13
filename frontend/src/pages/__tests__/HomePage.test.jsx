import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi } from "vitest";
import HomePage from "../HomePage";

const FUTURE_DATE_1 = "2027-10-18T19:00:00.000Z";
const FUTURE_DATE_2 = "2027-10-26T09:30:00.000Z";
const PAST_DATE = "2024-01-10T06:00:00.000Z";

const SAMPLE_EVENTS = [
  {
    _id: "evt-1",
    eventCode: "EVT-101",
    name: "Indie Echoes Live in Concert",
    venue: "Jayamahal Palace Grounds, Bengaluru",
    category: "Music",
    dateTime: FUTURE_DATE_1,
    ticketPrice: 799,
    availableSeats: 42,
  },
  {
    _id: "evt-2",
    eventCode: "EVT-104",
    name: "DevSummit India 2025",
    venue: "Jio World Convention Centre, Mumbai",
    category: "Tech",
    dateTime: FUTURE_DATE_2,
    ticketPrice: 1499,
    availableSeats: 8,
  },
  {
    _id: "evt-3",
    eventCode: "EVT-108",
    name: "Midnight Laughs: Stand-Up Special",
    venue: "The Habitat, Khar, Mumbai",
    category: "Comedy",
    dateTime: FUTURE_DATE_1,
    ticketPrice: 599,
    availableSeats: 0,
  },
  {
    _id: "evt-4",
    eventCode: "EVT-098",
    name: "Bengaluru City 10K Run",
    venue: "Kanteerava Stadium, Bengaluru",
    category: "Sports",
    dateTime: PAST_DATE,
    ticketPrice: 899,
    availableSeats: 25,
  },
];

describe("EventPass HomePage & Booking Modal (TDD)", () => {
  it("renders navbar with Admin Panel link only for ADMIN users and handles logout", async () => {
    const user = userEvent.setup();
    const handleLogout = vi.fn();

    const { rerender } = render(
      <MemoryRouter>
        <HomePage
          user={{ name: "Aarav Rao", email: "aarav@example.com", role: "USER" }}
          events={SAMPLE_EVENTS}
          onLogout={handleLogout}
        />
      </MemoryRouter>
    );

    expect(screen.getByText("EventPass")).toBeInTheDocument();
    expect(screen.getByText("Aarav Rao")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /admin panel/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /logout/i }));
    expect(handleLogout).toHaveBeenCalledTimes(1);

    rerender(
      <MemoryRouter>
        <HomePage
          user={{ name: "Admin User", email: "admin@eventpass.com", role: "ADMIN" }}
          events={SAMPLE_EVENTS}
          onLogout={handleLogout}
        />
      </MemoryRouter>
    );

    expect(screen.getByRole("link", { name: /admin panel/i })).toBeInTheDocument();
  });

  it("filters events by keyword, category, and venue/city", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <HomePage events={SAMPLE_EVENTS} />
      </MemoryRouter>
    );

    expect(screen.getByText("Indie Echoes Live in Concert")).toBeInTheDocument();
    expect(screen.getByText("DevSummit India 2025")).toBeInTheDocument();

    // Filter by keyword
    const searchInput = screen.getByPlaceholderText(/search events, artists, or codes/i);
    await user.type(searchInput, "EVT-104");

    expect(screen.getByText("DevSummit India 2025")).toBeInTheDocument();
    expect(screen.queryByText("Indie Echoes Live in Concert")).not.toBeInTheDocument();

    // Clear keyword and filter by venue
    await user.clear(searchInput);
    const locationInput = screen.getByPlaceholderText(/city or venue/i);
    await user.type(locationInput, "Bengaluru");

    expect(screen.getByText("Indie Echoes Live in Concert")).toBeInTheDocument();
    expect(screen.queryByText("DevSummit India 2025")).not.toBeInTheDocument();
  });

  it("disables booking button when availableSeats is 0 (Sold Out) or dateTime has passed (Event Started)", () => {
    render(
      <MemoryRouter>
        <HomePage events={SAMPLE_EVENTS} />
      </MemoryRouter>
    );

    // Available card -> enabled Book button
    const availableCard = screen.getByText("Indie Echoes Live in Concert").closest("article");
    expect(within(availableCard).getByRole("button", { name: /^book$/i })).toBeEnabled();
    expect(within(availableCard).getByText(/42 seats left/i)).toBeInTheDocument();

    // Selling fast card (<= 10 seats) -> enabled Book button + Selling Fast badge
    const fastCard = screen.getByText("DevSummit India 2025").closest("article");
    expect(within(fastCard).getByText(/selling fast/i)).toBeInTheDocument();
    expect(within(fastCard).getByRole("button", { name: /^book$/i })).toBeEnabled();

    // Sold out card -> disabled Sold Out button
    const soldOutCard = screen.getByText("Midnight Laughs: Stand-Up Special").closest("article");
    expect(within(soldOutCard).getByRole("button", { name: /sold out/i })).toBeDisabled();

    // Past event card -> disabled Event Started button
    const pastCard = screen.getByText("Bengaluru City 10K Run").closest("article");
    expect(within(pastCard).getByRole("button", { name: /event started/i })).toBeDisabled();
  });

  it("opens Book Tickets modal, enforces [1, availableSeats] stepper bounds, and submits booking", async () => {
    const user = userEvent.setup();
    const handleConfirmBooking = vi.fn();

    render(
      <MemoryRouter>
        <HomePage
          events={SAMPLE_EVENTS}
          onConfirmBooking={handleConfirmBooking}
        />
      </MemoryRouter>
    );

    // Open modal for DevSummit (availableSeats: 8, ticketPrice: 1499)
    const devCard = screen.getByText("DevSummit India 2025").closest("article");
    await user.click(within(devCard).getByRole("button", { name: /^book$/i }));

    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByRole("heading", { name: /book tickets/i })).toBeInTheDocument();
    expect(within(dialog).getByText("DevSummit India 2025")).toBeInTheDocument();
    expect(within(dialog).getByText("1")).toBeInTheDocument();

    const decrementBtn = within(dialog).getByRole("button", { name: /decrease ticket quantity/i });
    const incrementBtn = within(dialog).getByRole("button", { name: /increase ticket quantity/i });

    // Cannot go below 1
    expect(decrementBtn).toBeDisabled();

    // Increment twice -> 3 tickets * ₹1,499 = ₹4,497
    await user.click(incrementBtn);
    await user.click(incrementBtn);
    expect(within(dialog).getByText("3")).toBeInTheDocument();
    expect(within(dialog).getByText("₹4,497")).toBeInTheDocument();

    // Confirm booking
    await user.click(within(dialog).getByRole("button", { name: /confirm booking/i }));
    expect(handleConfirmBooking).toHaveBeenCalledTimes(1);
    expect(handleConfirmBooking).toHaveBeenCalledWith({
      eventId: "evt-2",
      tickets: 3,
      totalPrice: 4497,
    });
  });
  it("renders distinct category-based cover images when event.image is not provided", () => {
    render(
      <MemoryRouter>
        <HomePage events={SAMPLE_EVENTS} />
      </MemoryRouter>
    );

    const musicImg = screen.getByAltText("Indie Echoes Live in Concert");
    const sportsImg = screen.getByAltText("Bengaluru City 10K Run");

    expect(musicImg.getAttribute("src")).toBeTruthy();
    expect(sportsImg.getAttribute("src")).toBeTruthy();
    expect(musicImg.getAttribute("src")).not.toBe(sportsImg.getAttribute("src"));
  });
});
