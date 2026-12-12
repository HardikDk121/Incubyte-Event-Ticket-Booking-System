import { Event } from "../../models/Event.js";

export const createEvent = async (data) => {
  const normalizedCode = data.eventCode.trim().toUpperCase();
  const existing = await Event.findOne({ eventCode: normalizedCode });
  if (existing) {
    const err = new Error(`Event code '${normalizedCode}' already exists`);
    err.statusCode = 409;
    throw err;
  }

  return Event.create({
    ...data,
    eventCode: normalizedCode,
  });
};

export const getUpcomingEvents = async () => {
  return Event.find({ dateTime: { $gt: new Date() } }).sort({ dateTime: 1 });
};

export const searchEvents = async ({
  name,
  venue,
  category,
  startDate,
  endDate,
  minPrice,
  maxPrice,
}) => {
  const filter = {};

  if (name) {
    filter.name = { $regex: name.trim(), $options: "i" };
  }
  if (venue) {
    filter.venue = { $regex: venue.trim(), $options: "i" };
  }
  if (category && category !== "All") {
    filter.category = { $regex: `^${category.trim()}$`, $options: "i" };
  }
  if (startDate || endDate) {
    filter.dateTime = {};
    if (startDate) filter.dateTime.$gte = new Date(startDate);
    if (endDate) filter.dateTime.$lte = new Date(endDate);
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.ticketPrice = {};
    if (minPrice !== undefined && minPrice !== "") {
      filter.ticketPrice.$gte = Number(minPrice);
    }
    if (maxPrice !== undefined && maxPrice !== "") {
      filter.ticketPrice.$lte = Number(maxPrice);
    }
  }

  return Event.find(filter).sort({ dateTime: 1 });
};

export const updateEvent = async (eventId, updates) => {
  const event = await Event.findById(eventId);
  if (!event) {
    const err = new Error("Event not found");
    err.statusCode = 404;
    throw err;
  }

  if (updates.eventCode) {
    const normalizedCode = updates.eventCode.trim().toUpperCase();
    const duplicate = await Event.findOne({
      eventCode: normalizedCode,
      _id: { $ne: eventId },
    });
    if (duplicate) {
      const err = new Error(`Event code '${normalizedCode}' already exists`);
      err.statusCode = 409;
      throw err;
    }
    updates.eventCode = normalizedCode;
  }

  Object.assign(event, updates);
  await event.save();
  return event;
};

export const deleteEvent = async (eventId) => {
  const deleted = await Event.findByIdAndDelete(eventId);
  if (!deleted) {
    const err = new Error("Event not found");
    err.statusCode = 404;
    throw err;
  }
  return deleted;
};
