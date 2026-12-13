import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import AuthPage from "../AuthPage";

describe("EventPass AuthPage", () => {
  it("renders branding and defaults to the Login tab", () => {
    render(<AuthPage />);

    expect(screen.getByText("EventPass")).toBeInTheDocument();
    expect(
      screen.getByText(/sign in to manage your tickets and bookings/i)
    ).toBeInTheDocument();

    expect(screen.getByRole("tab", { name: /login/i })).toHaveAttribute(
      "data-state",
      "active"
    );
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /sign in/i })
    ).toBeInTheDocument();
  });

  it("toggles login password visibility when clicking the eye button", async () => {
    const user = userEvent.setup();
    render(<AuthPage />);

    const passwordInput = screen.getByLabelText(/^password$/i);
    const toggleBtn = screen.getByRole("button", {
      name: /toggle password visibility/i,
    });

    expect(passwordInput).toHaveAttribute("type", "password");
    await user.click(toggleBtn);
    expect(passwordInput).toHaveAttribute("type", "text");
    await user.click(toggleBtn);
    expect(passwordInput).toHaveAttribute("type", "password");
  });

  it("autofills demo credentials when clicking Attendee or Organizer cards", async () => {
    const user = userEvent.setup();
    render(<AuthPage />);

    const emailInput = screen.getByLabelText(/email address/i);
    const passwordInput = screen.getByLabelText(/^password$/i);

    await user.click(screen.getByRole("button", { name: /attendee \(user\)/i }));
    expect(emailInput).toHaveValue("user@eventpass.com");
    expect(passwordInput).toHaveValue("UserPass123!");

    await user.click(
      screen.getByRole("button", { name: /organizer \(admin\)/i })
    );
    expect(emailInput).toHaveValue("admin@eventpass.com");
    expect(passwordInput).toHaveValue("AdminPass123!");
  });

  it("submits login form with email, password, and rememberMe state", async () => {
    const user = userEvent.setup();
    const handleLogin = vi.fn();
    render(<AuthPage onLogin={handleLogin} />);

    await user.type(
      screen.getByLabelText(/email address/i),
      "arjun@example.com"
    );
    await user.type(screen.getByLabelText(/^password$/i), "Password123!");
    await user.click(screen.getByLabelText(/keep me signed in/i));
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    expect(handleLogin).toHaveBeenCalledTimes(1);
    expect(handleLogin).toHaveBeenCalledWith({
      email: "arjun@example.com",
      password: "Password123!",
      rememberMe: true,
    });
  });

  it("switches to Create Account tab and submits registration payload", async () => {
    const user = userEvent.setup();
    const handleRegister = vi.fn();
    render(<AuthPage onRegister={handleRegister} />);

    await user.click(screen.getByRole("tab", { name: /create account/i }));

    await user.type(screen.getByLabelText(/full name/i), "Alex Morgan");
    await user.type(
      screen.getByLabelText(/email address/i),
      "alex@example.com"
    );
    await user.type(screen.getByLabelText(/^password$/i), "Password123!");
    await user.click(screen.getByRole("button", { name: /create account/i }));

    expect(handleRegister).toHaveBeenCalledTimes(1);
    expect(handleRegister).toHaveBeenCalledWith({
      name: "Alex Morgan",
      email: "alex@example.com",
      password: "Password123!",
      role: "USER",
    });
  });
});
describe("EventPass AuthPage Strict Opaque Validation", () => {
  it("shows generic 'Validation failed' and blocks submit when Full name contains digits", async () => {
    const user = userEvent.setup();
    const handleRegister = vi.fn();
    render(<AuthPage onRegister={handleRegister} />);

    await user.click(screen.getByRole("tab", { name: /create account/i }));
    await user.type(screen.getByLabelText(/full name/i), "Alex 99");
    await user.type(screen.getByLabelText(/email address/i), "alex@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "Password123!");
    await user.click(screen.getByRole("button", { name: /create account/i }));

    expect(handleRegister).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(/full name must be 2–50 characters and contain only letters/i);
  });

  it("shows generic 'Validation failed' and blocks submit when password lacks complexity", async () => {
    const user = userEvent.setup();
    const handleRegister = vi.fn();
    render(<AuthPage onRegister={handleRegister} />);

    await user.click(screen.getByRole("tab", { name: /create account/i }));
    await user.type(screen.getByLabelText(/full name/i), "Alex Morgan");
    await user.type(screen.getByLabelText(/email address/i), "alex@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "weakpass");
    await user.click(screen.getByRole("button", { name: /create account/i }));

    expect(handleRegister).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(/password must be at least 8 characters/i);
  });
});
