import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect } from "vitest";
import { AppRoutes } from "../App";

describe("EventPass Application Routing", () => {
  it("renders HomePage on default route '/'", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { name: /discover events/i })
    ).toBeInTheDocument();
  });

  it("renders AuthPage on '/login'", () => {
    render(
      <MemoryRouter initialEntries={["/login"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(
      screen.getByText(/sign in to manage your tickets and bookings/i)
    ).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /login/i })).toBeInTheDocument();
  });

  it("redirects unauthenticated users from '/bookings' to '/login'", () => {
    render(
      <MemoryRouter initialEntries={["/bookings"]}>
        <AppRoutes user={null} />
      </MemoryRouter>
    );

    expect(
      screen.getByText(/sign in to manage your tickets and bookings/i)
    ).toBeInTheDocument();
  });

  it("allows authenticated USER to access '/bookings'", () => {
    render(
      <MemoryRouter initialEntries={["/bookings"]}>
        <AppRoutes
          user={{ id: "1", name: "Alex Morgan", email: "alex@example.com", role: "USER" }}
        />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { name: /my bookings/i })
    ).toBeInTheDocument();
  });

  it("blocks non-ADMIN users from '/admin' and redirects to '/'", () => {
    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <AppRoutes
          user={{ id: "1", name: "Alex Morgan", email: "alex@example.com", role: "USER" }}
        />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { name: /discover events/i })
    ).toBeInTheDocument();
  });

  it("allows ADMIN users to access '/admin'", () => {
    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <AppRoutes
          user={{ id: "2", name: "Admin User", email: "admin@eventpass.com", role: "ADMIN" }}
        />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { name: /manage events/i })
    ).toBeInTheDocument();
  });
  it("renders NotFoundPage for unknown routes", () => {
    render(
      <MemoryRouter initialEntries={["/some-non-existent-page"]}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByText("404")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /page not found/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /back to events/i })
    ).toHaveAttribute("href", "/");
  });
});
