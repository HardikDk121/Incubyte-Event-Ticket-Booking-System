import { z } from "zod";
import { registerUser, loginUser } from "./auth.service.js";

const NAME_REGEX = /^[A-Za-z\s'-]+$/;
const STRICT_EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const STRONG_PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+=])[A-Za-z\d@$!%*?&#^()_\-+=]{8,72}$/;

export const PASSWORD_CRITERIA_MESSAGE =
  "Password must be at least 8 characters and include uppercase, lowercase, number, and special character (@$!%*?&#^()_-+=)";

const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(50, "Full name must be at most 50 characters")
    .regex(NAME_REGEX, "Full name must contain only letters, spaces, hyphens, or apostrophes"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254, "Email address is too long")
    .regex(STRICT_EMAIL_REGEX, "Please enter a valid email address"),
  password: z
    .string()
    .regex(STRONG_PASSWORD_REGEX, PASSWORD_CRITERIA_MESSAGE),
  role: z.enum(["USER", "ADMIN"]).optional(),
});

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254, "Email address is too long")
    .regex(STRICT_EMAIL_REGEX, "Please enter a valid email address"),
  password: z.string().min(1, "Password is required").max(72),
});

export const register = async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: parsed.error.issues[0].message });
    }

    const result = await registerUser(parsed.data);
    return res.status(201).json(result);
  } catch (error) {
    return next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: parsed.error.issues[0].message });
    }

    const result = await loginUser(parsed.data);
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
};
