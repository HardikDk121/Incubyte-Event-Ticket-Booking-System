import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Ticket,
  Plus,
  Pencil,
  Trash2,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

const ADMIN_CATEGORIES = ["Music", "Tech", "Comedy", "Sports", "Arts", "Workshops"];

const DEFAULT_ADMIN_EVENTS = [
  {
    _id: "evt-1042",
    eventCode: "EVT-1042",
    name: "Sunburn Arena: Martin Garrix",
    venue: "DY Patil Stadium, Mumbai",
    category: "Music",
    dateTime: "2027-03-14T19:00:00.000Z",
    ticketPrice: 2499,
    availableSeats: 420,
    totalSeats: 1500,
  },
  {
    _id: "evt-1048",
    eventCode: "EVT-1048",
    name: "React India Conference 2025",
    venue: "BIEC, Bengaluru",
    category: "Tech",
    dateTime: "2027-04-04T09:30:00.000Z",
    ticketPrice: 4999,
    availableSeats: 185,
    totalSeats: 600,
  },
  {
    _id: "evt-1051",
    eventCode: "EVT-1051",
    name: "Zakir Khan Live: Tathastu",
    venue: "Siri Fort Auditorium, Delhi",
    category: "Comedy",
    dateTime: "2027-04-12T18:30:00.000Z",
    ticketPrice: 1299,
    availableSeats: 42,
    totalSeats: 800,
  },
  {
    _id: "evt-1055",
    eventCode: "EVT-1055",
    name: "IPL 2025: MI vs CSK",
    venue: "Wankhede Stadium, Mumbai",
    category: "Sports",
    dateTime: "2027-04-20T19:30:00.000Z",
    ticketPrice: 3500,
    availableSeats: 310,
    totalSeats: 2000,
  },
];

const CATEGORY_BADGE_CLASSES = {
  Music: "bg-[#e2dfff] text-[#3323cc] hover:bg-[#e2dfff]",
  Tech: "bg-[#e5eeff] text-[#464555] hover:bg-[#e5eeff]",
  Comedy: "bg-[#ffddb8] text-[#653e00] hover:bg-[#ffddb8]",
  Sports: "bg-[#ffdbcc] text-[#7b2f00] hover:bg-[#ffdbcc]",
  Arts: "bg-[#dce9ff] text-[#3525cd] hover:bg-[#dce9ff]",
  Workshops: "bg-[#eff4ff] text-[#0b1c30] hover:bg-[#eff4ff]",
};

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AD";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatTableDate(dateTime) {
  const date = new Date(dateTime);
  if (Number.isNaN(date.getTime())) return String(dateTime);
  const datePart = date.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  });
  const timePart = date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  });
  return `${datePart} · ${timePart}`;
}

function toDateTimeLocalValue(dateTime) {
  if (!dateTime) return "";
  const date = new Date(dateTime);
  if (Number.isNaN(date.getTime())) return String(dateTime).slice(0, 16);
  const tzOffsetMs = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - tzOffsetMs).toISOString().slice(0, 16);
}

function getMinDateTimeLocal() {
  return toDateTimeLocalValue(new Date());
}

export default function AdminEventsPage({
  user = null,
  events = DEFAULT_ADMIN_EVENTS,
  onLogout,
  onCreateEvent,
  onUpdateEvent,
  onDeleteEvent,
  onAddSeats,
}) {
  const [items, setItems] = useState(events);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Create / Edit Dialog state
  const [formOpen, setFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [formError, setFormError] = useState("");
  const [formValues, setFormValues] = useState({
    eventCode: "",
    name: "",
    venue: "",
    category: "Music",
    dateTime: "",
    ticketPrice: "",
    availableSeats: "",
  });

  // Add Seats Dialog state
  const [seatTargetEvent, setSeatTargetEvent] = useState(null);
  const [seatsToAdd, setSeatsToAdd] = useState("50");

  useEffect(() => {
    setItems(events);
  }, [events]);

  const openCreateDialog = () => {
    setEditingEvent(null);
    setFormError("");
    setFormValues({
      eventCode: "",
      name: "",
      venue: "",
      category: "Music",
      dateTime: "",
      ticketPrice: "",
      availableSeats: "",
    });
    setFormOpen(true);
  };

  const openEditDialog = (evt) => {
    setEditingEvent(evt);
    setFormError("");
    setFormValues({
      eventCode: evt.eventCode || "",
      name: evt.name || "",
      venue: evt.venue || "",
      category: evt.category || "Music",
      dateTime: toDateTimeLocalValue(evt.dateTime),
      ticketPrice: String(evt.ticketPrice ?? ""),
      availableSeats: String(evt.availableSeats ?? ""),
    });
    setFormOpen(true);
  };

  const handleSaveEvent = (e) => {
    e.preventDefault();
    setFormError("");

    const normalizedCode = formValues.eventCode.trim().toUpperCase();
    if (!normalizedCode) {
      setFormError("Event code is required.");
      return;
    }

    const duplicate = items.some(
      (evt) =>
        evt.eventCode.toUpperCase() === normalizedCode &&
        evt._id !== editingEvent?._id
    );
    if (duplicate) {
      setFormError("Event code already exists. Please use a unique code.");
      return;
    }

    const parsedDate = formValues.dateTime ? new Date(formValues.dateTime) : null;
    if (!parsedDate || Number.isNaN(parsedDate.getTime()) || parsedDate <= new Date()) {
      setFormError("Event date and time must be in the future.");
      return;
    }

    const parsedPrice = Number(formValues.ticketPrice) || 0;
    const parsedSeats = Number(formValues.availableSeats) || 0;
    const isoDate = parsedDate.toISOString();

    if (editingEvent) {
      const updatedPayload = {
        eventCode: normalizedCode,
        name: formValues.name.trim(),
        venue: formValues.venue.trim(),
        category: formValues.category,
        dateTime: isoDate,
        ticketPrice: parsedPrice,
        availableSeats: parsedSeats,
      };
      setItems((prev) =>
        prev.map((evt) =>
          evt._id === editingEvent._id ? { ...evt, ...updatedPayload } : evt
        )
      );
      onUpdateEvent?.(editingEvent._id, updatedPayload);
    } else {
      const newEvent = {
        _id: `evt-${Date.now()}`,
        eventCode: normalizedCode,
        name: formValues.name.trim(),
        venue: formValues.venue.trim(),
        category: formValues.category,
        dateTime: isoDate,
        ticketPrice: parsedPrice,
        availableSeats: parsedSeats,
        totalSeats: parsedSeats,
      };
      setItems((prev) => [...prev, newEvent]);
      onCreateEvent?.(newEvent);
    }

    setFormOpen(false);
  };

  const handleConfirmAddSeats = (e) => {
    e.preventDefault();
    if (!seatTargetEvent) return;
    const increment = Math.max(1, Number(seatsToAdd) || 0);

    setItems((prev) =>
      prev.map((evt) =>
        evt._id === seatTargetEvent._id
          ? {
              ...evt,
              availableSeats: Number(evt.availableSeats) + increment,
              totalSeats: evt.totalSeats
                ? Number(evt.totalSeats) + increment
                : undefined,
            }
          : evt
      )
    );
    onAddSeats?.(seatTargetEvent._id, increment);
    setSeatTargetEvent(null);
  };

  const handleDelete = (eventId) => {
    setItems((prev) => prev.filter((evt) => evt._id !== eventId));
    onDeleteEvent?.(eventId);
  };

  const minDateTime = getMinDateTimeLocal();

  return (
    <div className="min-h-screen bg-[#f8f9ff] text-[#0b1c30] flex flex-col text-sm antialiased">
      {/* Sticky TopAppBar */}
      <header className="bg-white sticky top-0 z-40 w-full border-b border-[#c7c4d8]/60 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex justify-between items-center w-full">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#4f46e5] flex items-center justify-center text-white shadow-xs">
              <Ticket className="w-5 h-5" />
            </div>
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
              className="text-sm font-medium text-[#464555] hover:text-[#3525cd] transition-colors py-1"
            >
              My Bookings
            </Link>
            <Link
              to="/admin"
              className="text-sm font-semibold text-[#3525cd] border-b-2 border-[#3525cd] pb-1 transition-colors"
            >
              Admin Panel
            </Link>
          </nav>

          {/* Right User Profile & Logout */}
          <div className="hidden md:flex items-center gap-3">
            <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-[#eff4ff] border border-[#c7c4d8]">
              <div className="w-6 h-6 rounded-full bg-[#4f46e5] text-white flex items-center justify-center text-[11px] font-semibold">
                {getInitials(user?.name || "Admin")}
              </div>
              <span className="text-xs font-medium text-[#0b1c30]">
                {user?.name || "Admin"}
              </span>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onLogout}
              className="rounded-lg border-[#c7c4d8] bg-white text-[#0b1c30] hover:bg-[#eff4ff] gap-1.5"
            >
              <LogOut className="w-4 h-4 text-[#464555]" />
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
          <div className="md:hidden border-t border-[#c7c4d8] bg-white px-4 py-4 space-y-3">
            <nav className="flex flex-col space-y-2 text-sm font-medium">
              <Link to="/" className="text-[#464555] py-1">
                Explore Events
              </Link>
              <Link to="/bookings" className="text-[#464555] py-1">
                My Bookings
              </Link>
              <Link to="/admin" className="text-[#3525cd] font-semibold py-1">
                Admin Panel
              </Link>
            </nav>
            <div className="pt-2 border-t border-[#c7c4d8]/60 flex items-center justify-between">
              <span className="text-xs font-medium text-[#0b1c30]">
                {user?.name || "Admin"}
              </span>
              <Button type="button" variant="outline" size="sm" onClick={onLogout}>
                Logout
              </Button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-6 py-8 md:py-10">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#0b1c30]">
              Manage Events
            </h1>
            <p className="text-sm text-[#464555] mt-1">
              Create, update, and manage ticket inventory for all upcoming events.
            </p>
          </div>
          <Button
            type="button"
            onClick={openCreateDialog}
            className="px-5 py-2.5 h-10 rounded-lg bg-[#4f46e5] hover:bg-[#3525cd] text-white font-semibold shadow-xs gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Event</span>
          </Button>
        </div>

        {/* Events Data Table Card */}
        <section className="bg-white rounded-xl border border-[#c7c4d8] shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#eff4ff] border-b border-[#c7c4d8]">
                  <th className="py-3.5 px-4 text-xs font-semibold text-[#464555] whitespace-nowrap">
                    Event Code
                  </th>
                  <th className="py-3.5 px-4 text-xs font-semibold text-[#464555] whitespace-nowrap">
                    Event Name
                  </th>
                  <th className="py-3.5 px-4 text-xs font-semibold text-[#464555] whitespace-nowrap">
                    Category
                  </th>
                  <th className="py-3.5 px-4 text-xs font-semibold text-[#464555] whitespace-nowrap">
                    Venue
                  </th>
                  <th className="py-3.5 px-4 text-xs font-semibold text-[#464555] whitespace-nowrap">
                    Date &amp; Time
                  </th>
                  <th className="py-3.5 px-4 text-xs font-semibold text-[#464555] whitespace-nowrap text-right">
                    Ticket Price (₹)
                  </th>
                  <th className="py-3.5 px-4 text-xs font-semibold text-[#464555] whitespace-nowrap text-right">
                    Available Seats
                  </th>
                  <th className="py-3.5 px-4 text-xs font-semibold text-[#464555] whitespace-nowrap text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#c7c4d8]">
                {items.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="py-10 px-4 text-center text-sm text-[#464555]"
                    >
                      No events available. Click &ldquo;+ Create New Event&rdquo;ldquo;Create New Event&ldquo;+ Create New Event&rdquo;rdquo; to add one.
                    </td>
                  </tr>
                ) : (
                  items.map((evt) => {
                    const badgeClass =
                      CATEGORY_BADGE_CLASSES[evt.category] ||
                      "bg-[#e5eeff] text-[#464555] hover:bg-[#e5eeff]";

                    return (
                      <tr
                        key={evt._id}
                        className="hover:bg-[#eff4ff]/50 transition-colors"
                      >
                        <td className="py-4 px-4 text-xs font-semibold text-[#3525cd] whitespace-nowrap">
                          {evt.eventCode}
                        </td>
                        <td className="py-4 px-4 text-base font-semibold text-[#0b1c30]">
                          {evt.name}
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <Badge
                            className={`px-2.5 py-0.5 rounded-full text-xs font-medium border-0 ${badgeClass}`}
                          >
                            {evt.category}
                          </Badge>
                        </td>
                        <td className="py-4 px-4 text-sm text-[#464555]">
                          {evt.venue}
                        </td>
                        <td className="py-4 px-4 text-sm text-[#464555] whitespace-nowrap">
                          {formatTableDate(evt.dateTime)}
                        </td>
                        <td className="py-4 px-4 text-base font-semibold text-[#0b1c30] text-right tabular-nums whitespace-nowrap">
                          ₹{Number(evt.ticketPrice).toLocaleString("en-IN")}
                        </td>
                        <td className="py-4 px-4 text-right tabular-nums whitespace-nowrap">
                          <span className="text-base font-semibold text-[#0b1c30]">
                            {evt.availableSeats}
                          </span>
                          {evt.totalSeats && (
                            <span className="text-xs font-medium text-[#464555] ml-1">
                              / {Number(evt.totalSeats).toLocaleString("en-IN")}
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSeatTargetEvent(evt);
                                setSeatsToAdd("50");
                              }}
                              className="h-8 px-2.5 rounded-lg border-[#c7c4d8] bg-white text-xs font-medium text-[#0b1c30] hover:bg-[#eff4ff]"
                            >
                              + Add Seats
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              aria-label={`Edit ${evt.name}`}
                              onClick={() => openEditDialog(evt)}
                              className="h-8 w-8 rounded-lg text-[#464555] hover:text-[#3525cd] hover:bg-[#eff4ff]"
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              aria-label={`Delete ${evt.name}`}
                              onClick={() => handleDelete(evt._id)}
                              className="h-8 w-8 rounded-lg text-[#ba1a1a] hover:bg-[#ffdad6]/50 hover:text-[#93000a]"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#eff4ff] border-t border-[#c7c4d8] mt-auto">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-[#464555]">
            © 2026 EventPass. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-[#464555]">
            <Link to="/" className="hover:text-[#3525cd] transition-colors">
              Explore Events
            </Link>
            <Link to="/bookings" className="hover:text-[#3525cd] transition-colors">
              My Bookings
            </Link>
            <a href="#help" onClick={(e) => e.preventDefault()} className="hover:text-[#3525cd] transition-colors">
              Help Center
            </a>
            <a href="#terms" onClick={(e) => e.preventDefault()} className="hover:text-[#3525cd] transition-colors">
              Terms of Service
            </a>
            <a href="#privacy" onClick={(e) => e.preventDefault()} className="hover:text-[#3525cd] transition-colors">
              Privacy Policy
            </a>
          </div>
        </div>
      </footer>

      {/* Create / Edit Event Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-md bg-white border border-[#c7c4d8] rounded-xl p-0 overflow-hidden gap-0">
          <DialogHeader className="px-6 py-5 border-b border-[#c7c4d8] text-left">
            <DialogTitle className="text-xl font-semibold text-[#0b1c30]">
              {editingEvent ? "Edit Event" : "Create Event"}
            </DialogTitle>
            <DialogDescription className="sr-only">
              Fill out event details including unique event code, venue, schedule, price, and seats.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveEvent} noValidate className="flex flex-col">
            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {formError && (
                <div
                  role="alert"
                  className="rounded-lg border border-[#ba1a1a]/30 bg-[#ffdad6] px-3.5 py-2.5 text-sm text-[#93000a]"
                >
                  {formError}
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="admin-event-code" className="text-sm font-medium text-[#0b1c30]">
                  Event Code
                </Label>
                <Input
                  id="admin-event-code"
                  type="text"
                  required
                  placeholder="e.g. EVT-1060"
                  value={formValues.eventCode}
                  onChange={(e) =>
                    setFormValues((prev) => ({ ...prev, eventCode: e.target.value }))
                  }
                  className="rounded-lg border-[#c7c4d8] bg-white text-sm text-[#0b1c30] uppercase focus-visible:ring-[#4f46e5]"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="admin-event-name" className="text-sm font-medium text-[#0b1c30]">
                  Event Name
                </Label>
                <Input
                  id="admin-event-name"
                  type="text"
                  required
                  placeholder="Enter event title"
                  value={formValues.name}
                  onChange={(e) =>
                    setFormValues((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="rounded-lg border-[#c7c4d8] bg-white text-sm text-[#0b1c30] focus-visible:ring-[#4f46e5]"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="admin-event-venue" className="text-sm font-medium text-[#0b1c30]">
                  Venue
                </Label>
                <Input
                  id="admin-event-venue"
                  type="text"
                  required
                  placeholder="Enter venue & city"
                  value={formValues.venue}
                  onChange={(e) =>
                    setFormValues((prev) => ({ ...prev, venue: e.target.value }))
                  }
                  className="rounded-lg border-[#c7c4d8] bg-white text-sm text-[#0b1c30] focus-visible:ring-[#4f46e5]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="admin-event-category" className="text-sm font-medium text-[#0b1c30]">
                    Category
                  </Label>
                  <Select
                    value={formValues.category}
                    onValueChange={(val) =>
                      setFormValues((prev) => ({ ...prev, category: val }))
                    }
                  >
                    <SelectTrigger
                      id="admin-event-category"
                      className="w-full rounded-lg border-[#c7c4d8] bg-white text-sm text-[#0b1c30]"
                    >
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {ADMIN_CATEGORIES.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="admin-event-datetime" className="text-sm font-medium text-[#0b1c30]">
                    Date &amp; Time
                  </Label>
                  <Input
                    id="admin-event-datetime"
                    type="datetime-local"
                    min={minDateTime}
                    required
                    value={formValues.dateTime}
                    onChange={(e) =>
                      setFormValues((prev) => ({ ...prev, dateTime: e.target.value }))
                    }
                    className="rounded-lg border-[#c7c4d8] bg-white text-sm text-[#0b1c30] focus-visible:ring-[#4f46e5]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="admin-event-price" className="text-sm font-medium text-[#0b1c30]">
                    Ticket Price (₹)
                  </Label>
                  <Input
                    id="admin-event-price"
                    type="number"
                    min="0"
                    required
                    placeholder="0"
                    value={formValues.ticketPrice}
                    onChange={(e) =>
                      setFormValues((prev) => ({ ...prev, ticketPrice: e.target.value }))
                    }
                    className="rounded-lg border-[#c7c4d8] bg-white text-sm text-[#0b1c30] tabular-nums focus-visible:ring-[#4f46e5]"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="admin-event-seats" className="text-sm font-medium text-[#0b1c30]">
                    Total / Available Seats
                  </Label>
                  <Input
                    id="admin-event-seats"
                    type="number"
                    min="1"
                    required
                    placeholder="0"
                    value={formValues.availableSeats}
                    onChange={(e) =>
                      setFormValues((prev) => ({ ...prev, availableSeats: e.target.value }))
                    }
                    className="rounded-lg border-[#c7c4d8] bg-white text-sm text-[#0b1c30] tabular-nums focus-visible:ring-[#4f46e5]"
                  />
                </div>
              </div>
            </div>

            <DialogFooter className="px-6 py-4 border-t border-[#c7c4d8] bg-[#eff4ff] flex flex-row items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setFormOpen(false)}
                className="rounded-lg border-[#c7c4d8] bg-white text-[#0b1c30] hover:bg-[#e5eeff]"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="rounded-lg bg-[#4f46e5] hover:bg-[#3525cd] text-white font-semibold"
              >
                Save Event
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Seats Dialog */}
      <Dialog
        open={Boolean(seatTargetEvent)}
        onOpenChange={(isOpen) => {
          if (!isOpen) setSeatTargetEvent(null);
        }}
      >
        <DialogContent className="sm:max-w-sm bg-white border border-[#c7c4d8] rounded-xl p-0 overflow-hidden gap-0">
          <DialogHeader className="px-6 py-4 border-b border-[#c7c4d8] text-left">
            <DialogTitle className="text-lg font-semibold text-[#0b1c30]">
              Add Seat Inventory
            </DialogTitle>
            <DialogDescription className="text-xs text-[#464555]">
              {seatTargetEvent
                ? `Increase available seats for ${seatTargetEvent.name} (${seatTargetEvent.eventCode}).`
                : ""}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleConfirmAddSeats}>
            <div className="p-6 space-y-2">
              <Label htmlFor="seats-to-add" className="text-sm font-medium text-[#0b1c30]">
                Seats to Add
              </Label>
              <Input
                id="seats-to-add"
                type="number"
                min="1"
                required
                value={seatsToAdd}
                onChange={(e) => setSeatsToAdd(e.target.value)}
                className="rounded-lg border-[#c7c4d8] bg-white text-sm text-[#0b1c30] tabular-nums focus-visible:ring-[#4f46e5]"
              />
            </div>

            <DialogFooter className="px-6 py-4 border-t border-[#c7c4d8] bg-[#eff4ff] flex flex-row items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setSeatTargetEvent(null)}
                className="rounded-lg border-[#c7c4d8] bg-white text-[#0b1c30]"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="rounded-lg bg-[#4f46e5] hover:bg-[#3525cd] text-white font-semibold"
              >
                Confirm Add Seats
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
