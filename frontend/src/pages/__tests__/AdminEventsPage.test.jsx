import { render, screen, within, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi } from "vitest";
import AdminEventsPage from "../AdminEventsPage";

const INITIAL_EVENTS = [
  {
    _id: "evt-1042",
    eventCode: "EVT-1042",
    name: "Sunburn Arena: Martin Garrix",
    venue: "DY Patil Stadium, Mumbai",
    category: "Music",
    dateTime: "2027-03-14T19:00:00.000Z",
    ticketPrice: 2499,
    availableSeats: 420,
    totalSeats: 1500,
  },
  {
    _id: "evt-1048",
    eventCode: "EVT-1048",
    name: "React India Conference 2025",
    venue: "BIEC, Bengaluru",
    category: "Tech",
    dateTime: "2027-04-04T09:30:00.000Z",
    ticketPrice: 4999,
    availableSeats: 185,
    totalSeats: 600,
  },
];

describe("EventPass AdminEventsPage (TDD)", () => {
  it("renders Manage Events heading, table columns, and existing event rows", () => {
    render(
      <MemoryRouter>
        <AdminEventsPage
          user={{ id: "a1", name: "Admin", email: "admin@eventpass.com", role: "ADMIN" }}
          events={INITIAL_EVENTS}
        />
      </MemoryRouter>
    );

    expect(screen.getByRole("heading", { name: /manage events/i })).toBeInTheDocument();
    const createBtn = screen.getByRole("button", { name: /create new event/i });
    expect(createBtn).toBeInTheDocument();
    expect(createBtn).toHaveTextContent(/^Create New Event$/);

    expect(screen.getByText("EVT-1042")).toBeInTheDocument();
    expect(screen.getByText("Sunburn Arena: Martin Garrix")).toBeInTheDocument();
    expect(screen.getByText("DY Patil Stadium, Mumbai")).toBeInTheDocument();
    expect(screen.getByText("₹2,499")).toBeInTheDocument();
    expect(screen.getByText("420")).toBeInTheDocument();
  });

  it("creates a new event and blocks duplicate event codes with a clear inline error", async () => {
    const user = userEvent.setup();
    const handleCreateEvent = vi.fn();

    render(
      <MemoryRouter>
        <AdminEventsPage
          user={{ id: "a1", name: "Admin", email: "admin@eventpass.com", role: "ADMIN" }}
          events={INITIAL_EVENTS}
          onCreateEvent={handleCreateEvent}
        />
      </MemoryRouter>
    );

    // 1. Attempt duplicate eventCode -> rejected with clear error
    await user.click(screen.getByRole("button", { name: /create new event/i }));
    const dialog = screen.getByRole("dialog");

    await user.type(within(dialog).getByLabelText(/event code/i), "evt-1042");
    await user.type(within(dialog).getByLabelText(/event name/i), "Duplicate Concert");
    await user.type(within(dialog).getByLabelText(/venue/i), "Mumbai Arena");
    await user.type(within(dialog).getByLabelText(/date & time/i), "2027-05-10T19:00");
    await user.type(within(dialog).getByLabelText(/ticket price/i), "1999");
    await user.type(within(dialog).getByLabelText(/seats/i), "500");
    await user.click(within(dialog).getByRole("button", { name: /save event/i }));

    expect(within(dialog).getByRole("alert")).toHaveTextContent(/event code already exists/i);
    expect(handleCreateEvent).not.toHaveBeenCalled();

    // 2. Fix eventCode to unique EVT-1060 -> succeeds and adds row
    const codeInput = within(dialog).getByLabelText(/event code/i);
    await user.clear(codeInput);
    await user.type(codeInput, "evt-1060");
    await user.click(within(dialog).getByRole("button", { name: /save event/i }));

    expect(handleCreateEvent).toHaveBeenCalledTimes(1);
    expect(handleCreateEvent).toHaveBeenCalledWith(
      expect.objectContaining({
        eventCode: "EVT-1060",
        name: "Duplicate Concert",
        venue: "Mumbai Arena",
        ticketPrice: 1999,
        availableSeats: 500,
      })
    );
    expect(screen.getByText("EVT-1060")).toBeInTheDocument();
  });

  it("blocks creating an event with a past date and time", async () => {
    const user = userEvent.setup();
    const handleCreateEvent = vi.fn();

    render(
      <MemoryRouter>
        <AdminEventsPage
          user={{ id: "a1", name: "Admin", email: "admin@eventpass.com", role: "ADMIN" }}
          events={INITIAL_EVENTS}
          onCreateEvent={handleCreateEvent}
        />
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: /create new event/i }));
    const dialog = screen.getByRole("dialog");

    const dateInput = within(dialog).getByLabelText(/date & time/i);
    expect(dateInput).toHaveAttribute("min");

    await user.type(within(dialog).getByLabelText(/event code/i), "EVT-1099");
    await user.type(within(dialog).getByLabelText(/event name/i), "Past Time Event");
    await user.type(within(dialog).getByLabelText(/venue/i), "Rajkot Arena");
    fireEvent.change(dateInput, { target: { value: "2020-01-10T10:00" } });
    await user.type(within(dialog).getByLabelText(/ticket price/i), "500");
    await user.type(within(dialog).getByLabelText(/seats/i), "100");
    await user.click(within(dialog).getByRole("button", { name: /save event/i }));

    expect(within(dialog).getByRole("alert")).toHaveTextContent(
      /event date and time must be in the future/i
    );
    expect(handleCreateEvent).not.toHaveBeenCalled();
  });

  it("edits an existing event and updates the table row", async () => {
    const user = userEvent.setup();
    const handleUpdateEvent = vi.fn();

    render(
      <MemoryRouter>
        <AdminEventsPage
          user={{ id: "a1", name: "Admin", email: "admin@eventpass.com", role: "ADMIN" }}
          events={INITIAL_EVENTS}
          onUpdateEvent={handleUpdateEvent}
        />
      </MemoryRouter>
    );

    const sunburnRow = screen.getByText("EVT-1042").closest("tr");
    await user.click(within(sunburnRow).getByRole("button", { name: /edit/i }));

    const dialog = screen.getByRole("dialog");
    const nameInput = within(dialog).getByLabelText(/event name/i);
    expect(nameInput).toHaveValue("Sunburn Arena: Martin Garrix");

    await user.clear(nameInput);
    await user.type(nameInput, "Sunburn Arena: Updated Lineup");
    await user.click(within(dialog).getByRole("button", { name: /save event/i }));

    expect(handleUpdateEvent).toHaveBeenCalledTimes(1);
    expect(handleUpdateEvent).toHaveBeenCalledWith(
      "evt-1042",
      expect.objectContaining({ name: "Sunburn Arena: Updated Lineup" })
    );
    expect(screen.getByText("Sunburn Arena: Updated Lineup")).toBeInTheDocument();
  });

  it("adds seats to an event via + Add Seats modal and deletes an event row", async () => {
    const user = userEvent.setup();
    const handleAddSeats = vi.fn();
    const handleDeleteEvent = vi.fn();

    render(
      <MemoryRouter>
        <AdminEventsPage
          user={{ id: "a1", name: "Admin", email: "admin@eventpass.com", role: "ADMIN" }}
          events={INITIAL_EVENTS}
          onAddSeats={handleAddSeats}
          onDeleteEvent={handleDeleteEvent}
        />
      </MemoryRouter>
    );

    // Add 50 seats to EVT-1048 (185 -> 235)
    const reactRow = screen.getByText("EVT-1048").closest("tr");
    await user.click(within(reactRow).getByRole("button", { name: /\+ add seats/i }));

    const dialog = screen.getByRole("dialog");
    const seatsToAddInput = within(dialog).getByLabelText(/seats to add/i);
    await user.clear(seatsToAddInput);
    await user.type(seatsToAddInput, "50");
    await user.click(within(dialog).getByRole("button", { name: /confirm add seats/i }));

    expect(handleAddSeats).toHaveBeenCalledWith("evt-1048", 50);
    expect(within(reactRow).getByText("235")).toBeInTheDocument();

    // Delete EVT-1042
    const sunburnRow = screen.getByText("EVT-1042").closest("tr");
    await user.click(within(sunburnRow).getByRole("button", { name: /delete/i }));

    expect(handleDeleteEvent).toHaveBeenCalledWith("evt-1042");
    expect(screen.queryByText("EVT-1042")).not.toBeInTheDocument();
  });
});
