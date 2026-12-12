import mongoose from "mongoose";
import { Event } from "../../models/Event.js";
import { Booking } from "../../models/Booking.js";

export const bookTickets = async ({ userId, eventId, tickets }) => {
  if (!Number.isInteger(tickets) || tickets < 1) {
    const err = new Error("Ticket count must be a whole number of at least 1");
    err.statusCode = 400;
    throw err;
  }

  const session = await mongoose.startSession();
  let createdBooking;

  try {
    await session.withTransaction(async () => {
      const event = await Event.findById(eventId).session(session);
      if (!event) {
        const err = new Error("Event not found");
        err.statusCode = 404;
        throw err;
      }

      if (new Date(event.dateTime) <= new Date()) {
        const err = new Error("Cannot book tickets for a past event");
        err.statusCode = 400;
        throw err;
      }

      const updatedEvent = await Event.findOneAndUpdate(
        {
          _id: eventId,
          dateTime: { $gt: new Date() },
          availableSeats: { $gte: tickets },
        },
        { $inc: { availableSeats: -tickets } },
        { new: true, session }
      );

      if (!updatedEvent) {
        const err = new Error("Not enough seats available for this booking");
        err.statusCode = 400;
        throw err;
      }

      const [booking] = await Booking.create(
        [
          {
            userId,
            eventId,
            tickets,
            totalPrice: updatedEvent.ticketPrice * tickets,
            status: "CONFIRMED",
            bookedAt: new Date(),
          },
        ],
        { session }
      );

      createdBooking = booking;
    });

    return createdBooking;
  } finally {
    await session.endSession();
  }
};

export const addEventSeats = async ({ eventId, seats }) => {
  if (!Number.isInteger(seats) || seats < 1) {
    const err = new Error("Seats to add must be a whole number of at least 1");
    err.statusCode = 400;
    throw err;
  }

  const session = await mongoose.startSession();
  let updatedEvent;

  try {
    await session.withTransaction(async () => {
      updatedEvent = await Event.findByIdAndUpdate(
        eventId,
        { $inc: { availableSeats: seats } },
        { new: true, session }
      );

      if (!updatedEvent) {
        const err = new Error("Event not found");
        err.statusCode = 404;
        throw err;
      }
    });

    return updatedEvent;
  } finally {
    await session.endSession();
  }
};
