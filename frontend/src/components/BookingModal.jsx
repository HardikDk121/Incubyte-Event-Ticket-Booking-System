import { useState, useEffect } from "react";
import { MapPin, Calendar, Minus, Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export function formatEventDate(dateTime) {
  const date = new Date(dateTime);
  if (Number.isNaN(date.getTime())) return String(dateTime);
  const datePart = date.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  });
  const timePart = date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  });
  return `${datePart} • ${timePart}`;
}

export default function BookingModal({
  event,
  open,
  onOpenChange,
  onConfirmBooking,
  isSubmitting = false,
}) {
  const [tickets, setTickets] = useState(1);

  useEffect(() => {
    setTickets(1);
  }, [event?._id, open]);

  if (!event) return null;

  const maxSeats = Math.max(1, Number(event.availableSeats) || 1);
  const unitPrice = Number(event.ticketPrice) || 0;
  const totalPrice = unitPrice * tickets;

  const handleDecrement = () => {
    setTickets((prev) => Math.max(1, prev - 1));
  };

  const handleIncrement = () => {
    setTickets((prev) => Math.min(maxSeats, prev + 1));
  };

  const handleConfirm = () => {
    onConfirmBooking?.({
      eventId: event._id,
      tickets,
      totalPrice,
    });
    onOpenChange?.(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-white border border-[#c7c4d8] rounded-xl p-0 overflow-hidden gap-0">
        <DialogHeader className="px-6 py-4 border-b border-[#c7c4d8] text-left">
          <DialogTitle className="text-xl font-semibold text-[#0b1c30]">
            Book Tickets
          </DialogTitle>
          <DialogDescription className="sr-only">
            Select the number of tickets to book for {event.name}
          </DialogDescription>
        </DialogHeader>

        <div className="p-6 space-y-5">
          <div>
            <h4 className="text-lg font-semibold text-[#0b1c30] mb-1">
              {event.name}
            </h4>
            <p className="text-sm text-[#464555] flex items-center gap-1.5 mb-1">
              <MapPin className="w-4 h-4 shrink-0 text-[#464555]" />
              <span>{event.venue}</span>
            </p>
            <p className="text-xs font-medium text-[#3525cd] flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              <span>{formatEventDate(event.dateTime)}</span>
            </p>
          </div>

          <div className="p-4 rounded-lg bg-[#eff4ff] border border-[#c7c4d8] flex items-center justify-between">
            <div>
              <div className="text-xs font-medium text-[#464555]">
                Ticket Price
              </div>
              <div className="text-base font-semibold text-[#0b1c30] tabular-nums">
                ₹{unitPrice.toLocaleString("en-IN")}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Decrease ticket quantity"
                disabled={tickets <= 1 || isSubmitting}
                onClick={handleDecrement}
                className="w-8 h-8 rounded-lg border-[#c7c4d8] bg-white text-[#0b1c30] hover:bg-[#e5eeff]"
              >
                <Minus className="w-4 h-4" />
              </Button>
              <span
                aria-label="Selected ticket quantity"
                className="text-base font-semibold text-[#0b1c30] w-6 text-center tabular-nums"
              >
                {tickets}
              </span>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Increase ticket quantity"
                disabled={tickets >= maxSeats || isSubmitting}
                onClick={handleIncrement}
                className="w-8 h-8 rounded-lg border-[#c7c4d8] bg-white text-[#0b1c30] hover:bg-[#e5eeff]"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#c7c4d8]">
            <span className="text-base text-[#464555]">Total Price</span>
            <span className="text-xl font-semibold text-[#3525cd] tabular-nums">
              ₹{totalPrice.toLocaleString("en-IN")}
            </span>
          </div>
        </div>

        <DialogFooter className="px-6 py-4 bg-[#eff4ff] border-t border-[#c7c4d8] flex flex-row items-center justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange?.(false)}
            disabled={isSubmitting}
            className="rounded-lg border-[#c7c4d8] bg-white text-[#0b1c30] hover:bg-[#e5eeff]"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
            disabled={isSubmitting}
            className="rounded-lg bg-[#4f46e5] hover:bg-[#3525cd] text-white"
          >
            {isSubmitting ? "Booking..." : "Confirm Booking"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
