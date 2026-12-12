import { Router } from "express";
import { authenticate, requireAdmin } from "../../middleware/auth.middleware.js";
import {
  handleCreateEvent,
  handleGetEvents,
  handleSearchEvents,
  handleUpdateEvent,
  handleDeleteEvent,
} from "./event.controller.js";
import {
  handleBookTickets,
  handleAddSeats,
} from "../bookings/booking.controller.js";

const router = Router();

router.use(authenticate);

router.get("/search", handleSearchEvents);
router.get("/", handleGetEvents);
router.post("/", requireAdmin, handleCreateEvent);
router.put("/:id", requireAdmin, handleUpdateEvent);
router.delete("/:id", requireAdmin, handleDeleteEvent);

router.post("/:id/book", handleBookTickets);
router.post("/:id/add-seats", requireAdmin, handleAddSeats);

export default router;
