import { z } from "zod";
import { registerUser, loginUser } from "./auth.service.js";

const NAME_REGEX = /^[A-Za-z\s'-]+$/;
const STRICT_EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const STRONG_PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+=])[A-Za-z\d@$!%*?&#^()_\-+=]{8,72}$/;

const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2)
    .max(50)
    .regex(NAME_REGEX),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254)
    .regex(STRICT_EMAIL_REGEX),
  password: z
    .string()
    .regex(STRONG_PASSWORD_REGEX),
  role: z.enum(["USER", "ADMIN"]).optional(),
});

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254)
    .regex(STRICT_EMAIL_REGEX),
  password: z.string().min(1).max(72),
});

export const register = async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Validation failed" });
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
      return res.status(400).json({ message: "Validation failed" });
    }

    const result = await loginUser(parsed.data);
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
};
