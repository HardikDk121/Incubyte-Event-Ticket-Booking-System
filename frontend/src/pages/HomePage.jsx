import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Ticket,
  Search,
  Tag,
  MapPin,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import BookingModal, { formatEventDate } from "@/components/BookingModal";
import { EVENT_CATEGORIES, MOCK_EVENTS } from "@/data/mockEvents";

const CATEGORY_IMAGES = {
  music:
    "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=900&q=80",
  sports:
    "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=900&q=80",
  tech:
    "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80",
  comedy:
    "https://images.unsplash.com/photo-1585699324551-f6c309eedeca?auto=format&fit=crop&w=900&q=80",
  arts:
    "https://images.unsplash.com/photo-1531243269054-5ebf6f34081e?auto=format&fit=crop&w=900&q=80",
  workshops:
    "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=900&q=80",
};

const DEFAULT_FALLBACK_IMG =
  "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80";

function getEventCoverImage(event) {
  if (event?.image) return event.image;
  const key = String(event?.category || "").trim().toLowerCase();
  return CATEGORY_IMAGES[key] || DEFAULT_FALLBACK_IMG;
}

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "EP";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function HomePage({
  user = null,
  events = MOCK_EVENTS,
  onLogout,
  onConfirmBooking,
}) {
  const [keyword, setKeyword] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [locationFilter, setLocationFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const filteredEvents = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    const loc = locationFilter.trim().toLowerCase();

    return events.filter((evt) => {
      if (selectedCategory !== "All" && evt.category !== selectedCategory) {
        return false;
      }
      if (kw) {
        const haystack = `${evt.name} ${evt.eventCode} ${evt.venue} ${evt.category}`.toLowerCase();
        if (!haystack.includes(kw)) return false;
      }
      if (loc && !evt.venue.toLowerCase().includes(loc)) {
        return false;
      }
      if (dateFilter) {
        const evtDateStr = new Date(evt.dateTime).toISOString().slice(0, 10);
        if (evtDateStr !== dateFilter) return false;
      }
      return true;
    });
  }, [events, keyword, selectedCategory, locationFilter, dateFilter]);

  const now = new Date();

  return (
    <div className="min-h-screen bg-[#f8f9ff] text-[#0b1c30] flex flex-col antialiased">
      {/* Top Sticky Navbar */}
      <header className="sticky top-0 z-40 w-full bg-white border-b border-[#c7c4d8]/60 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex justify-between items-center h-16">
          {/* Brand Logo */}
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
              className="text-sm font-semibold text-[#3525cd] border-b-2 border-[#3525cd] pb-1 transition-colors"
            >
              Explore Events
            </Link>
            <Link
              to="/bookings"
              className="text-sm font-medium text-[#464555] hover:text-[#3525cd] transition-colors"
            >
              My Bookings
            </Link>
            {user?.role === "ADMIN" && (
              <Link
                to="/admin"
                className="text-sm font-medium text-[#464555] hover:text-[#3525cd] transition-colors"
              >
                Admin Panel
              </Link>
            )}
          </nav>

          {/* Right Profile & Auth Controls */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#eff4ff] border border-[#c7c4d8]">
                  <div className="w-6 h-6 rounded-full bg-[#4f46e5] text-white flex items-center justify-center text-[11px] font-semibold">
                    {getInitials(user.name)}
                  </div>
                  <span className="text-xs font-medium text-[#0b1c30]">
                    {user.name}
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
              </>
            ) : (
              <>
                <Button asChild variant="outline" size="sm" className="rounded-lg border-[#c7c4d8]">
                  <Link to="/login">Login</Link>
                </Button>
                <Button asChild size="sm" className="rounded-lg bg-[#4f46e5] hover:bg-[#3525cd] text-white">
                  <Link to="/login">Sign Up</Link>
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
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
              <Link to="/" className="text-[#3525cd] font-semibold py-1">
                Explore Events
              </Link>
              <Link to="/bookings" className="text-[#464555] py-1">
                My Bookings
              </Link>
              {user?.role === "ADMIN" && (
                <Link to="/admin" className="text-[#464555] py-1">
                  Admin Panel
                </Link>
              )}
            </nav>
            <div className="pt-2 border-t border-[#c7c4d8]/60 flex items-center justify-between">
              {user ? (
                <>
                  <span className="text-xs font-medium text-[#0b1c30]">{user.name}</span>
                  <Button type="button" variant="outline" size="sm" onClick={onLogout}>
                    Logout
                  </Button>
                </>
              ) : (
                <Button asChild size="sm" className="w-full bg-[#4f46e5] text-white">
                  <Link to="/login">Login / Sign Up</Link>
                </Button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-6 py-8 md:py-10">
        {/* Compact Hero Header & Inline Search/Filter Bar */}
        <section className="mb-10">
          <div className="max-w-2xl mb-6">
            <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-[#0b1c30] leading-tight mb-2">
              Discover Events. Create Memories.
            </h1>
            <p className="text-base text-[#464555]">
              Find live concerts, tech conferences, comedy nights, and workshops happening near you.
            </p>
          </div>

          {/* Inline Search & Filter Bar */}
          <div className="bg-white border border-[#c7c4d8] rounded-xl p-3 shadow-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
              {/* Keyword Search */}
              <div className="lg:col-span-4 relative">
                <Search className="w-4 h-4 text-[#464555] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Search events, artists, or codes..."
                  className="pl-10 pr-4 h-10 rounded-lg border-[#c7c4d8] bg-white text-sm text-[#0b1c30] placeholder:text-[#777587] focus-visible:ring-[#4f46e5]"
                />
              </div>

              {/* Category Dropdown */}
              <div className="lg:col-span-3 relative">
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger
                    aria-label="Filter by category"
                    className="w-full h-10 rounded-lg border-[#c7c4d8] bg-white text-sm text-[#0b1c30]"
                  >
                    <div className="flex items-center gap-2">
                      <Tag className="w-4 h-4 text-[#464555] shrink-0" />
                      <SelectValue placeholder="All Categories" />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    {EVENT_CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat === "All" ? "All Categories" : cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Location Input */}
              <div className="lg:col-span-3 relative">
                <MapPin className="w-4 h-4 text-[#464555] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  type="text"
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  placeholder="City or Venue (e.g. Bengaluru)"
                  className="pl-10 pr-4 h-10 rounded-lg border-[#c7c4d8] bg-white text-sm text-[#0b1c30] placeholder:text-[#777587] focus-visible:ring-[#4f46e5]"
                />
              </div>

              {/* Date Filter */}
              <div className="lg:col-span-2">
                <Input
                  type="date"
                  aria-label="Filter by date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border-[#c7c4d8] bg-white text-sm text-[#0b1c30] focus-visible:ring-[#4f46e5]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 3-Column Event Card Grid */}
        {filteredEvents.length === 0 ? (
          <div className="bg-white border border-[#c7c4d8] rounded-xl p-12 text-center">
            <h2 className="text-lg font-semibold text-[#0b1c30]">No events found</h2>
            <p className="text-sm text-[#464555] mt-1">
              Try adjusting your search keywords, category, city, or date filter.
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-4 rounded-lg border-[#c7c4d8]"
              onClick={() => {
                setKeyword("");
                setSelectedCategory("All");
                setLocationFilter("");
                setDateFilter("");
              }}
            >
              Reset Filters
            </Button>
          </div>
        ) : (
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((event) => {
              const isPast = new Date(event.dateTime) <= now;
              const isSoldOut = Number(event.availableSeats) <= 0;
              const isDisabled = isPast || isSoldOut;
              const isSellingFast = !isDisabled && Number(event.availableSeats) <= 10;

              let statusLabel = "Available";
              let statusClass = "bg-[#e2dfff] text-[#0f0069] hover:bg-[#e2dfff]";
              if (isPast) {
                statusLabel = "Event Started";
                statusClass = "bg-[#e5eeff] text-[#464555] hover:bg-[#e5eeff]";
              } else if (isSoldOut) {
                statusLabel = "Sold Out";
                statusClass = "bg-[#ffdad6] text-[#93000a] hover:bg-[#ffdad6]";
              } else if (isSellingFast) {
                statusLabel = "Selling Fast";
                statusClass = "bg-[#ffddb8] text-[#653e00] hover:bg-[#ffddb8]";
              }

              return (
                <article
                  key={event._id}
                  className={`bg-white border border-[#c7c4d8] rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col ${
                    isDisabled ? "opacity-90" : ""
                  }`}
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-[#e5eeff]">
                    <img
                      src={getEventCoverImage(event)}
                      alt={event.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3">
                      <Badge
                        variant="outline"
                        className="px-2.5 py-0.5 rounded-full bg-white/95 text-[#0b1c30] text-xs font-medium border-[#c7c4d8]"
                      >
                        {event.category}
                      </Badge>
                    </div>
                    <div className="absolute top-3 right-3">
                      <Badge className={`px-2.5 py-0.5 rounded-full text-xs font-medium border-0 ${statusClass}`}>
                        {statusLabel}
                      </Badge>
                    </div>
                  </div>

                  <CardContent className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span
                          className={`text-xs font-medium ${
                            isPast ? "text-[#464555]" : "text-[#3525cd]"
                          }`}
                        >
                          {formatEventDate(event.dateTime)}
                        </span>
                        <span className="text-[11px] font-semibold text-[#464555] bg-[#eff4ff] px-2 py-0.5 rounded">
                          {event.eventCode}
                        </span>
                      </div>

                      <h2 className="text-lg font-semibold text-[#0b1c30] mb-1">
                        {event.name}
                      </h2>

                      <p className="text-sm text-[#464555] flex items-center gap-1 mb-4">
                        <MapPin className="w-4 h-4 shrink-0 text-[#464555]" />
                        <span>{event.venue}</span>
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#c7c4d8] flex items-center justify-between">
                      <div>
                        <div className="text-base font-semibold text-[#0b1c30] tabular-nums">
                          ₹{Number(event.ticketPrice).toLocaleString("en-IN")}
                        </div>
                        <div
                          className={`text-xs font-medium ${
                            isSoldOut
                              ? "text-[#ba1a1a]"
                              : isSellingFast
                              ? "text-[#855300]"
                              : "text-[#464555]"
                          }`}
                        >
                          {isPast
                            ? "Registration closed"
                            : `${event.availableSeats} seats left`}
                        </div>
                      </div>

                      <Button
                        type="button"
                        disabled={isDisabled}
                        onClick={() => setSelectedEvent(event)}
                        className={
                          isDisabled
                            ? "px-4 py-2 rounded-lg bg-[#e5eeff] text-[#464555] cursor-not-allowed"
                            : "px-4 py-2 rounded-lg bg-[#4f46e5] hover:bg-[#3525cd] text-white"
                        }
                      >
                        {isPast ? "Event Started" : isSoldOut ? "Sold Out" : "Book"}
                      </Button>
                    </div>
                  </CardContent>
                </article>
              );
            })}
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#eff4ff] border-t border-[#c7c4d8] mt-12">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-sm text-[#464555]">
            © 2026 EventPass. All rights reserved.
          </div>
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

      {/* Book Tickets Dialog */}
      <BookingModal
        event={selectedEvent}
        open={Boolean(selectedEvent)}
        onOpenChange={(isOpen) => {
          if (!isOpen) setSelectedEvent(null);
        }}
        onConfirmBooking={onConfirmBooking}
      />
    </div>
  );
}
