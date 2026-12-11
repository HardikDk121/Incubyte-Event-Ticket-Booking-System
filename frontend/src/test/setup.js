import "@testing-library/jest-dom/vitest";

import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import HomePage from "../HomePage";

describe("EventPass HomePage (TDD Specification)", () => {
  it("renders navbar branding, navigation links, and auth actions", () => {
    render(<HomePage />);

    const header = screen.getByRole("banner");
    expect(within(header).getByText("EventPass")).toBeInTheDocument();
    expect(within(header).getByRole("link", { name: /explore events/i })).toBeInTheDocument();
    expect(within(header).getByRole("link", { name: /categories/i })).toBeInTheDocument();
    expect(within(header).getByRole("link", { name: /my bookings/i })).toBeInTheDocument();
    expect(within(header).getByRole("button", { name: /login/i })).toBeInTheDocument();
    expect(within(header).getByRole("button", { name: /sign up/i })).toBeInTheDocument();
  });

  it("renders the hero headline and triggers search callback with query filters", async () => {
    const user = userEvent.setup();
    const handleSearch = vi.fn();
    render(<HomePage onSearch={handleSearch} />);

    expect(
      screen.getByRole("heading", { name: /discover events\. create memories\./i })
    ).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText(/search events, venues or categories/i);
    await user.type(searchInput, "Arijit");

    const searchButton = screen.getByRole("button", { name: /^search$/i });
    await user.click(searchButton);

    expect(handleSearch).toHaveBeenCalledTimes(1);
    expect(handleSearch).toHaveBeenCalledWith({
      query: "Arijit",
      location: "all",
      date: "any",
    });
  });

  it("renders all 6 event categories and triggers category selection", async () => {
    const user = userEvent.setup();
    const handleSelectCategory = vi.fn();
    render(<HomePage onSelectCategory={handleSelectCategory} />);

    const categories = ["Concerts", "Sports", "Tech", "Comedy", "Arts", "Workshops"];
    for (const category of categories) {
      expect(screen.getByRole("button", { name: new RegExp(category, "i") })).toBeInTheDocument();
    }

    await user.click(screen.getByRole("button", { name: /concerts/i }));
    expect(handleSelectCategory).toHaveBeenCalledWith("Concerts");
  });

  it("filters Featured Events using the filter pills and disables Sold Out booking buttons", async () => {
    const user = userEvent.setup();
    render(<HomePage />);

    // Default "All" shows all 3 featured cards
    expect(screen.getByText("Electric Nights")).toBeInTheDocument();
    expect(screen.getByText("Champions League")).toBeInTheDocument();
    expect(screen.getByText("Mughal-e-Azam: The Musical")).toBeInTheDocument();

    // Sold Out card must have a disabled button
    const soldOutBtn = screen.getByRole("button", { name: /sold out/i });
    expect(soldOutBtn).toBeDisabled();

    // Filter by "Free" shows only free events
    await user.click(screen.getByRole("button", { name: /^free$/i }));
    expect(screen.getByText("Open Source & AI Meetup")).toBeInTheDocument();
    expect(screen.queryByText("Electric Nights")).not.toBeInTheDocument();
  });

  it("toggles wishlist favorite state on an event card", async () => {
    const user = userEvent.setup();
    render(<HomePage />);

    const wishlistButtons = screen.getAllByRole("button", { name: /save event to wishlist/i });
    expect(wishlistButtons[0]).toHaveAttribute("aria-pressed", "false");

    await user.click(wishlistButtons[0]);
    expect(wishlistButtons[0]).toHaveAttribute("aria-pressed", "true");
  });

  it("renders Popular This Weekend, Why Choose EventPass, CTA banner, and footer", () => {
    render(<HomePage />);

    expect(screen.getByRole("heading", { name: /popular this weekend/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /a better way to experience events/i })).toBeInTheDocument();
    expect(screen.getByText(/instant booking/i)).toBeInTheDocument();
    expect(screen.getByText(/trusted & secure/i)).toBeInTheDocument();
    expect(screen.getByText(/24\/7 support/i)).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /ready to explore amazing events\?/i })
    ).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });
});