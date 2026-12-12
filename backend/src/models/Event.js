import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    eventCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    venue: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    dateTime: { type: Date, required: true },
    ticketPrice: { type: Number, required: true, min: 0 },
    availableSeats: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

export const Event = mongoose.model("Event", eventSchema);
