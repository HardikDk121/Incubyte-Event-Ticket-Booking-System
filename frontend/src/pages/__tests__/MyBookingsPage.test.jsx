import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi } from "vitest";
import MyBookingsPage from "../MyBookingsPage";

const UPCOMING_DATE_1 = "2027-11-22T19:00:00.000Z";
const UPCOMING_DATE_2 = "2027-12-05T09:30:00.000Z";
const PAST_DATE = "2025-08-30T10:00:00.000Z";

const SAMPLE_BOOKINGS = [
  {
    _id: "bk-2048",
    bookingCode: "BK-2048",
    tickets: 2,
    totalPrice: 1598,
    status: "CONFIRMED",
    bookedAt: "2026-10-12T16:18:00.000Z",
    event: {
      _id: "evt-101",
      eventCode: "EVT-101",
      name: "Sunburn Arena: Electronic Music Night",
      venue: "Jio World Convention Centre, Mumbai",
      dateTime: UPCOMING_DATE_1,
    },
  },
  {
    _id: "bk-1982",
    bookingCode: "BK-1982",
    tickets: 3,
    totalPrice: 3597,
    status: "CANCELLED",
    bookedAt: "2026-09-19T20:42:00.000Z",
    event: {
      _id: "evt-089",
      eventCode: "EVT-089",
      name: "Prateek Kuhad: Silhouettes Tour",
      venue: "Manpho Convention Centre, Bengaluru",
      dateTime: UPCOMING_DATE_2,
    },
  },
  {
    _id: "bk-1854",
    bookingCode: "BK-1854",
    tickets: 1,
    totalPrice: 1200,
    status: "CONFIRMED",
    bookedAt: "2025-08-10T14:15:00.000Z",
    event: {
      _id: "evt-062",
      eventCode: "EVT-062",
      name: "Design Systems & AI Workshop",
      venue: "91Springboard, Indiranagar, Bengaluru",
      dateTime: PAST_DATE,
    },
  },
];

describe("EventPass MyBookingsPage (TDD)", () => {
  it("renders user bookings with booking ID, event code, ticket count, stored total price, and status badges", () => {
    render(
      <MemoryRouter>
        <MyBookingsPage
          user={{ id: "u1", name: "Aarav Rao", email: "aarav@example.com", role: "USER" }}
          bookings={SAMPLE_BOOKINGS}
        />
      </MemoryRouter>
    );

    expect(screen.getByRole("heading", { name: /my bookings/i })).toBeInTheDocument();
    expect(screen.getByText("BK-2048")).toBeInTheDocument();
    expect(screen.getByText("EVT-101")).toBeInTheDocument();
    expect(screen.getByText("Sunburn Arena: Electronic Music Night")).toBeInTheDocument();
    expect(screen.getByText("2 Tickets")).toBeInTheDocument();
    expect(screen.getByText("₹1,598")).toBeInTheDocument();
    expect(screen.getByText("CANCELLED")).toBeInTheDocument();
  });

  it("shows Cancel Booking button ONLY on upcoming CONFIRMED bookings (hidden for CANCELLED or past events)", () => {
    render(
      <MemoryRouter>
        <MyBookingsPage
          user={{ id: "u1", name: "Aarav Rao", email: "aarav@example.com", role: "USER" }}
          bookings={SAMPLE_BOOKINGS}
        />
      </MemoryRouter>
    );

    // Upcoming CONFIRMED -> has Cancel Booking button
    const upcomingCard = screen
      .getByText("Sunburn Arena: Electronic Music Night")
      .closest("article");
    expect(
      within(upcomingCard).getByRole("button", { name: /cancel booking/i })
    ).toBeEnabled();

    // Already CANCELLED -> no Cancel Booking button
    const cancelledCard = screen
      .getByText("Prateek Kuhad: Silhouettes Tour")
      .closest("article");
    expect(
      within(cancelledCard).queryByRole("button", { name: /cancel booking/i })
    ).not.toBeInTheDocument();

    // Past CONFIRMED -> no Cancel Booking button
    const pastCard = screen
      .getByText("Design Systems & AI Workshop")
      .closest("article");
    expect(
      within(pastCard).queryByRole("button", { name: /cancel booking/i })
    ).not.toBeInTheDocument();
  });

  it("filters bookings using All, Confirmed, and Cancelled tabs", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <MyBookingsPage
          user={{ id: "u1", name: "Aarav Rao", email: "aarav@example.com", role: "USER" }}
          bookings={SAMPLE_BOOKINGS}
        />
      </MemoryRouter>
    );

    await user.click(screen.getByRole("tab", { name: /^cancelled$/i }));
    expect(screen.getByText("Prateek Kuhad: Silhouettes Tour")).toBeInTheDocument();
    expect(
      screen.queryByText("Sunburn Arena: Electronic Music Night")
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /^confirmed$/i }));
    expect(screen.getByText("Sunburn Arena: Electronic Music Night")).toBeInTheDocument();
    expect(
      screen.queryByText("Prateek Kuhad: Silhouettes Tour")
    ).not.toBeInTheDocument();
  });

  it("calls onCancelBooking and updates booking status to CANCELLED when Cancel Booking is clicked", async () => {
    const user = userEvent.setup();
    const handleCancel = vi.fn();

    render(
      <MemoryRouter>
        <MyBookingsPage
          user={{ id: "u1", name: "Aarav Rao", email: "aarav@example.com", role: "USER" }}
          bookings={SAMPLE_BOOKINGS}
          onCancelBooking={handleCancel}
        />
      </MemoryRouter>
    );

    const upcomingCard = screen
      .getByText("Sunburn Arena: Electronic Music Night")
      .closest("article");
    await user.click(
      within(upcomingCard).getByRole("button", { name: /cancel booking/i })
    );

    expect(handleCancel).toHaveBeenCalledTimes(1);
    expect(handleCancel).toHaveBeenCalledWith("bk-2048");
    expect(within(upcomingCard).getByText("CANCELLED")).toBeInTheDocument();
    expect(
      within(upcomingCard).queryByRole("button", { name: /cancel booking/i })
    ).not.toBeInTheDocument();
  });
});
