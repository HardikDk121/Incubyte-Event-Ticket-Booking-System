import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware.js";
import {
  handleGetMyBookings,
  handleCancelBooking,
} from "./booking.controller.js";

const router = Router();

router.use(authenticate);

router.get("/me", handleGetMyBookings);
router.post("/:id/cancel", handleCancelBooking);

export default router;
