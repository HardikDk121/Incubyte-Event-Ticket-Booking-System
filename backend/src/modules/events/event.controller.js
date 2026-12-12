import { z } from "zod";
import {
  createEvent,
  getUpcomingEvents,
  searchEvents,
  updateEvent,
  deleteEvent,
} from "./event.service.js";

const createEventSchema = z.object({
  eventCode: z.string().trim().min(1, "Event code is required"),
  name: z.string().trim().min(1, "Event name is required"),
  venue: z.string().trim().min(1, "Venue is required"),
  category: z.string().trim().min(1, "Category is required"),
  dateTime: z.coerce.date(),
  ticketPrice: z.number().min(0, "Ticket price cannot be negative"),
  availableSeats: z.number().int().min(0, "Available seats must be >= 0"),
});

const updateEventSchema = createEventSchema.partial();

export const handleCreateEvent = async (req, res, next) => {
  try {
    const parsed = createEventSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: "Validation failed",
        errors: parsed.error.flatten().fieldErrors,
      });
    }
    const event = await createEvent(parsed.data);
    return res.status(201).json(event);
  } catch (error) {
    return next(error);
  }
};

export const handleGetEvents = async (_req, res, next) => {
  try {
    const events = await getUpcomingEvents();
    return res.status(200).json(events);
  } catch (error) {
    return next(error);
  }
};

export const handleSearchEvents = async (req, res, next) => {
  try {
    const events = await searchEvents(req.query);
    return res.status(200).json(events);
  } catch (error) {
    return next(error);
  }
};

export const handleUpdateEvent = async (req, res, next) => {
  try {
    const parsed = updateEventSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: "Validation failed",
        errors: parsed.error.flatten().fieldErrors,
      });
    }
    const updated = await updateEvent(req.params.id, parsed.data);
    return res.status(200).json(updated);
  } catch (error) {
    return next(error);
  }
};

export const handleDeleteEvent = async (req, res, next) => {
  try {
    await deleteEvent(req.params.id);
    return res.status(200).json({ message: "Event deleted successfully" });
  } catch (error) {
    return next(error);
  }
};
