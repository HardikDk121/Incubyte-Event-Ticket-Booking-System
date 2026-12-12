import { z } from "zod";
import { bookTickets, addEventSeats, getUserBookings, cancelBooking } from "./booking.service.js";

const bookSchema = z.object({
  tickets: z.number().int("Ticket count must be a whole number").min(1, "At least 1 ticket is required"),
});

const addSeatsSchema = z.object({
  seats: z.number().int("Seats must be a whole number").min(1, "At least 1 seat is required"),
});

export const handleBookTickets = async (req, res, next) => {
  try {
    const parsed = bookSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: parsed.error.issues[0].message,
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const booking = await bookTickets({
      userId: req.user.id,
      eventId: req.params.id,
      tickets: parsed.data.tickets,
    });

    return res.status(201).json(booking);
  } catch (error) {
    return next(error);
  }
};

export const handleAddSeats = async (req, res, next) => {
  try {
    const parsed = addSeatsSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: parsed.error.issues[0].message,
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const updatedEvent = await addEventSeats({
      eventId: req.params.id,
      seats: parsed.data.seats,
    });

    return res.status(200).json(updatedEvent);
  } catch (error) {
    return next(error);
  }
};

export const handleGetMyBookings = async (req, res, next) => {
  try {
    const bookings = await getUserBookings(req.user.id);
    return res.status(200).json(bookings);
  } catch (error) {
    return next(error);
  }
};

export const handleCancelBooking = async (req, res, next) => {
  try {
    const booking = await cancelBooking({
      userId: req.user.id,
      bookingId: req.params.id,
    });
    return res.status(200).json(booking);
  } catch (error) {
    return next(error);
  }
};
