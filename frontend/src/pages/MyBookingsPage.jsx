import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Ticket,
  MapPin,
  Calendar,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatEventDate } from "@/components/BookingModal";

const DEFAULT_MOCK_BOOKINGS = [
  {
    _id: "bk-2048",
    bookingCode: "BK-2048",
    tickets: 2,
    totalPrice: 1598,
    status: "CONFIRMED",
    bookedAt: "2026-10-12T16:18:00.000Z",
    event: {
      _id: "evt-101",
      eventCode: "EVT-101",
      name: "Sunburn Arena: Electronic Music Night",
      venue: "Jio World Convention Centre, Mumbai",
      dateTime: "2027-11-22T19:00:00.000Z",
    },
  },
  {
    _id: "bk-2039",
    bookingCode: "BK-2039",
    tickets: 1,
    totalPrice: 4999,
    status: "CONFIRMED",
    bookedAt: "2026-10-05T11:05:00.000Z",
    event: {
      _id: "evt-114",
      eventCode: "EVT-114",
      name: "React India Developer Summit 2025",
      venue: "Taj Cidade de Goa, Panaji",
      dateTime: "2027-12-05T09:30:00.000Z",
    },
  },
  {
    _id: "bk-1982",
    bookingCode: "BK-1982",
    tickets: 3,
    totalPrice: 3597,
    status: "CANCELLED",
    bookedAt: "2026-09-19T20:42:00.000Z",
    event: {
      _id: "evt-089",
      eventCode: "EVT-089",
      name: "Prateek Kuhad: Silhouettes Tour",
      venue: "Manpho Convention Centre, Bengaluru",
      dateTime: "2027-11-02T18:30:00.000Z",
    },
  },
  {
    _id: "bk-1854",
    bookingCode: "BK-1854",
    tickets: 1,
    totalPrice: 1200,
    status: "CONFIRMED",
    bookedAt: "2025-08-10T14:15:00.000Z",
    event: {
      _id: "evt-062",
      eventCode: "EVT-062",
      name: "Design Systems & AI Workshop",
      venue: "91Springboard, Indiranagar, Bengaluru",
      dateTime: "2025-08-30T10:00:00.000Z",
    },
  },
];

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "EP";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatBookedOn(dateTime) {
  const date = new Date(dateTime);
  if (Number.isNaN(date.getTime())) return String(dateTime);
  const datePart = date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  const timePart = date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  });
  return `Booked on ${datePart}, ${timePart}`;
}

export default function MyBookingsPage({
  user = null,
  bookings = DEFAULT_MOCK_BOOKINGS,
  onLogout,
  onCancelBooking,
}) {
  const [items, setItems] = useState(bookings);
  const [statusFilter, setStatusFilter] = useState("all");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setItems(bookings);
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    return items.filter((booking) => {
      const normalized = String(booking.status || "").toUpperCase();
      if (statusFilter === "confirmed") return normalized === "CONFIRMED";
      if (statusFilter === "cancelled") return normalized === "CANCELLED";
      return true;
    });
  }, [items, statusFilter]);

  const handleCancel = (bookingId) => {
    setItems((prev) =>
      prev.map((item) =>
        item._id === bookingId
          ? { ...item, status: "CANCELLED", justCancelled: true }
          : item
      )
    );
    onCancelBooking?.(bookingId);
  };

  const now = new Date();

  return (
    <div className="min-h-screen bg-[#f8f9ff] text-[#0b1c30] flex flex-col antialiased">
      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-50 w-full bg-white border-b border-[#c7c4d8]/60 shadow-xs h-16 flex items-center">
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex justify-between items-center w-full">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#4f46e5] text-white">
              <Ticket className="h-4 w-4" />
            </span>
            <span className="text-lg font-bold text-[#0b1c30] tracking-tight">
              EventPass
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <Link
              to="/"
              className="text-sm font-medium text-[#464555] hover:text-[#3525cd] transition-colors py-1"
            >
              Explore Events
            </Link>
            <Link
              to="/bookings"
              className="text-sm font-semibold text-[#3525cd] border-b-2 border-[#3525cd] pb-1 transition-colors"
            >
              My Bookings
            </Link>
            {user?.role === "ADMIN" && (
              <Link
                to="/admin"
                className="text-sm font-medium text-[#464555] hover:text-[#3525cd] transition-colors py-1"
              >
                Admin Panel
              </Link>
            )}
          </nav>

          {/* User Profile & Logout */}
          <div className="hidden md:flex items-center gap-3">
            {user && (
              <div className="flex items-center gap-2 bg-[#eff4ff] border border-[#c7c4d8] px-3 py-1.5 rounded-full">
                <span className="w-6 h-6 rounded-full bg-[#4f46e5] text-white flex items-center justify-center text-[11px] font-semibold">
                  {getInitials(user.name)}
                </span>
                <span className="text-xs font-medium text-[#0b1c30]">
                  {user.name}
                </span>
              </div>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onLogout}
              className="rounded-lg border-[#c7c4d8] bg-white text-[#464555] hover:text-[#3525cd] hover:bg-[#eff4ff] gap-1.5"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </Button>
          </div>

          {/* Mobile Menu Toggle */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Toggle Menu"
            className="md:hidden"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-16 left-0 right-0 border-b border-[#c7c4d8] bg-white px-4 py-4 space-y-3 shadow-md">
            <nav className="flex flex-col space-y-2 text-sm font-medium">
              <Link to="/" className="text-[#464555] py-1">
                Explore Events
              </Link>
              <Link to="/bookings" className="text-[#3525cd] font-semibold py-1">
                My Bookings
              </Link>
              {user?.role === "ADMIN" && (
                <Link to="/admin" className="text-[#464555] py-1">
                  Admin Panel
                </Link>
              )}
            </nav>
            <div className="pt-2 border-t border-[#c7c4d8]/60 flex items-center justify-between">
              {user && (
                <span className="text-xs font-medium text-[#0b1c30]">
                  {user.name}
                </span>
              )}
              <Button type="button" variant="outline" size="sm" onClick={onLogout}>
                Logout
              </Button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 py-8 md:py-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#0b1c30]">
              My Bookings
            </h1>
            <p className="text-sm text-[#464555] mt-1">
              View and manage your booked event tickets
            </p>
          </div>

          <Tabs
            value={statusFilter}
            onValueChange={setStatusFilter}
            className="self-start md:self-auto"
          >
            <TabsList
              aria-label="Filter bookings by status"
              className="inline-flex p-1 bg-[#eff4ff] rounded-lg border border-[#c7c4d8] h-auto"
            >
              <TabsTrigger
                value="all"
                className="px-4 py-1.5 rounded-md text-sm font-medium text-[#464555] data-[state=active]:bg-[#4f46e5] data-[state=active]:text-white"
              >
                All
              </TabsTrigger>
              <TabsTrigger
                value="confirmed"
                className="px-4 py-1.5 rounded-md text-sm font-medium text-[#464555] data-[state=active]:bg-[#4f46e5] data-[state=active]:text-white"
              >
                Confirmed
              </TabsTrigger>
              <TabsTrigger
                value="cancelled"
                className="px-4 py-1.5 rounded-md text-sm font-medium text-[#464555] data-[state=active]:bg-[#4f46e5] data-[state=active]:text-white"
              >
                Cancelled
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {filteredBookings.length === 0 ? (
          <div className="bg-white border border-[#c7c4d8] rounded-xl p-10 text-center shadow-xs">
            <Ticket className="w-10 h-10 text-[#464555] mx-auto mb-2" />
            <h3 className="text-lg font-semibold text-[#0b1c30]">
              No bookings found
            </h3>
            <p className="text-sm text-[#464555] mt-1">
              There are no bookings matching the selected filter.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {filteredBookings.map((booking) => {
              const evt = booking.event || booking.eventId || {};
              const status = String(booking.status || "CONFIRMED").toUpperCase();
              const isConfirmed = status === "CONFIRMED";
              const isPast = evt.dateTime ? new Date(evt.dateTime) <= now : false;
              const canCancel = isConfirmed && !isPast;
              const ticketCount = Number(booking.tickets) || 1;
              const displayCode =
                booking.bookingCode ||
                `BK-${String(booking._id || "").slice(-4).toUpperCase()}`;

              return (
                <article
                  key={booking._id}
                  data-status={status.toLowerCase()}
                  className="bg-white border border-[#c7c4d8] rounded-xl p-5 md:p-6 shadow-xs hover:shadow-md transition-shadow"
                >
                  {/* Top Row: Booking ID, Event Code, Status Badge, Booked Timestamp */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#c7c4d8]">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-[#eff4ff] text-[#464555] border border-[#c7c4d8]">
                        {displayCode}
                      </span>
                      {evt.eventCode && (
                        <span className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-[#e2dfff] text-[#0f0069]">
                          {evt.eventCode}
                        </span>
                      )}
                      <Badge
                        className={
                          isConfirmed
                            ? "text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#dce9ff] text-[#3525cd] hover:bg-[#dce9ff] border-0"
                            : "text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#ffdad6] text-[#93000a] hover:bg-[#ffdad6] border-0"
                        }
                      >
                        {status}
                      </Badge>
                    </div>
                    <span className="text-xs font-medium text-[#464555]">
                      {formatBookedOn(booking.bookedAt)}
                    </span>
                  </div>

                  {/* Middle Row: Event Details & Ticket/Price Summary */}
                  <div className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <h2 className="text-lg font-semibold text-[#0b1c30]">
                        {evt.name || "Event"}
                      </h2>
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[#464555] text-sm">
                        {evt.venue && (
                          <span className="flex items-center gap-1.5">
                            <MapPin
                              className={`w-4 h-4 shrink-0 ${
                                canCancel ? "text-[#3525cd]" : "text-[#464555]"
                              }`}
                            />
                            {evt.venue}
                          </span>
                        )}
                        {evt.dateTime && (
                          <span className="flex items-center gap-1.5">
                            <Calendar
                              className={`w-4 h-4 shrink-0 ${
                                canCancel ? "text-[#3525cd]" : "text-[#464555]"
                              }`}
                            />
                            {formatEventDate(evt.dateTime)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center md:flex-col md:items-end justify-between gap-1 shrink-0">
                      <span className="text-xs font-medium text-[#464555]">
                        {ticketCount} {ticketCount === 1 ? "Ticket" : "Tickets"}
                      </span>
                      <span
                        className={`text-lg font-semibold tabular-nums ${
                          isConfirmed
                            ? "text-[#0b1c30]"
                            : "text-[#464555] line-through"
                        }`}
                      >
                        ₹{Number(booking.totalPrice).toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>

                  {/* Footer Row: Contextual Status & Cancel Button */}
                  <div className="pt-4 border-t border-[#c7c4d8] flex items-center justify-between gap-4">
                    <span className="text-sm text-[#464555]">
                      {!isConfirmed
                        ? booking.justCancelled
                          ? "Booking cancelled • Refund initiated"
                          : "Refund processed to original payment method"
                        : isPast
                        ? "Past event • Completed"
                        : "Upcoming event • E-ticket ready"}
                    </span>

                    {canCancel && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => handleCancel(booking._id)}
                        className="px-4 py-2 rounded-lg border-[#ba1a1a] text-[#ba1a1a] bg-white hover:bg-[#ffdad6] hover:text-[#93000a]"
                      >
                        Cancel Booking
                      </Button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#eff4ff] border-t border-[#c7c4d8] mt-auto">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex flex-col md:flex-row items-center gap-2 md:gap-4">
            <span className="text-lg font-bold text-[#0b1c30]">EventPass</span>
            <span className="text-sm text-[#464555]">
              © 2026 EventPass. All rights reserved.
            </span>
          </div>
          <div className="flex flex-wrap justify-center items-center gap-6 text-xs font-medium text-[#464555]">
            <Link to="/" className="hover:text-[#3525cd] transition-colors">
              Explore Events
            </Link>
            <Link
              to="/bookings"
              className="text-[#3525cd] font-semibold transition-colors"
            >
              My Bookings
            </Link>
            <a
              href="#help"
              onClick={(e) => e.preventDefault()}
              className="hover:text-[#3525cd] transition-colors"
            >
              Help Center
            </a>
            <a
              href="#terms"
              onClick={(e) => e.preventDefault()}
              className="hover:text-[#3525cd] transition-colors"
            >
              Terms of Service
            </a>
            <a
              href="#privacy"
              onClick={(e) => e.preventDefault()}
              className="hover:text-[#3525cd] transition-colors"
            >
              Privacy Policy
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
