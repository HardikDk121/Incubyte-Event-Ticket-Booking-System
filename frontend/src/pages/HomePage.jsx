import { useState } from "react";
import {
  Ticket,
  Search,
  MapPin,
  Calendar,
  ArrowRight,
  Heart,
  Users,
  Zap,
  ShieldCheck,
  Headphones,
  Music,
  Trophy,
  Laptop,
  Drama,
  Palette,
  Menu,
  X,
  Flame,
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
import { CATEGORIES, FEATURED_EVENTS, WEEKEND_EVENTS } from "@/data/mockEvents";

const CATEGORY_ICONS = {
  Music,
  Trophy,
  Laptop,
  Drama,
  Palette,
  Users,
};

export default function HomePage({
  onSearch = () => {},
  onSelectCategory = () => {},
  onBookEvent = () => {},
}) {
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("all");
  const [date, setDate] = useState("any");
  const [activeFilter, setActiveFilter] = useState("all");
  const [wishlist, setWishlist] = useState({});
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    onSearch({ query, location, date });
  };

  const toggleWishlist = (eventId) => {
    setWishlist((prev) => ({ ...prev, [eventId]: !prev[eventId] }));
  };

  const filteredFeatured = FEATURED_EVENTS.filter((evt) => {
    if (activeFilter === "all") return evt.tag !== "free";
    if (activeFilter === "this-week") return evt.tag === "this-week";
    if (activeFilter === "free") return evt.price === 0;
    return true;
  });

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* 1. NAVBAR */}
      <header className="sticky top-0 z-40 w-full border-b border-border/70 bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href="/" className="flex items-center gap-2.5 font-bold text-xl tracking-tight">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
              <Ticket className="h-5 w-5" />
            </span>
            <span>EventPass</span>
          </a>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
            <a
              href="#featured"
              className="text-primary border-b-2 border-primary pb-1 transition-colors"
            >
              Explore Events
            </a>
            <a
              href="#categories"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              Categories
            </a>
            <a
              href="/bookings"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              My Bookings
            </a>
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-3">
            <Button variant="outline" size="sm">
              Login
            </Button>
            <Button size="sm">Sign Up</Button>
          </div>

          {/* Mobile Menu Toggle */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label="Toggle Menu"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border bg-background px-4 py-4 space-y-3">
            <nav className="flex flex-col space-y-2 text-sm font-medium">
              <a href="#featured" className="text-primary py-1">
                Explore Events
              </a>
              <a href="#categories" className="text-muted-foreground py-1">
                Categories
              </a>
              <a href="/bookings" className="text-muted-foreground py-1">
                My Bookings
              </a>
            </nav>
            <div className="flex gap-2 pt-2">
              <Button variant="outline" className="flex-1">
                Login
              </Button>
              <Button className="flex-1">Sign Up</Button>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* 2. HERO SECTION */}
        <section className="relative overflow-hidden border-b border-border bg-gradient-to-br from-indigo-50/80 via-background to-violet-100/60">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7 space-y-6">
                <Badge
                  variant="secondary"
                  className="bg-primary/10 text-primary hover:bg-primary/15 px-3 py-1 text-xs font-semibold tracking-wider uppercase"
                >
                  Discover Your Next Experience
                </Badge>

                <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl leading-[1.1]">
                  Discover Events. <br />
                  <span className="text-primary">Create Memories.</span>
                </h1>

                <p className="max-w-xl text-base sm:text-lg text-muted-foreground">
                  Find concerts, sports, festivals and more. Book your tickets easily and enjoy
                  unforgettable experiences with instant digital passes.
                </p>

                {/* Responsive Search Bar */}
                <form
                  onSubmit={handleSearchSubmit}
                  className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 rounded-2xl border border-border bg-card p-2 shadow-lg max-w-2xl"
                >
                  <div className="relative flex-1 flex items-center">
                    <Search className="ml-3 h-4 w-4 text-muted-foreground shrink-0" />
                    <Input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search events, venues or categories..."
                      className="border-0 shadow-none focus-visible:ring-0 text-sm"
                    />
                  </div>

                  <div className="hidden sm:block h-6 w-px bg-border" />

                  <Select value={location} onValueChange={setLocation}>
                    <SelectTrigger className="w-full sm:w-[155px] border-0 shadow-none focus:ring-0 text-sm">
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <MapPin className="h-4 w-4 text-primary shrink-0" />
                        <SelectValue placeholder="All Locations" />
                      </div>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Locations</SelectItem>
                      <SelectItem value="rajkot">Rajkot</SelectItem>
                      <SelectItem value="ahmedabad">Ahmedabad</SelectItem>
                      <SelectItem value="surat">Surat</SelectItem>
                      <SelectItem value="bengaluru">Bengaluru</SelectItem>
                    </SelectContent>
                  </Select>

                  <div className="hidden sm:block h-6 w-px bg-border" />

                  <Select value={date} onValueChange={setDate}>
                    <SelectTrigger className="w-full sm:w-[140px] border-0 shadow-none focus:ring-0 text-sm">
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <Calendar className="h-4 w-4 text-primary shrink-0" />
                        <SelectValue placeholder="Any Date" />
                      </div>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="any">Any Date</SelectItem>
                      <SelectItem value="today">Today</SelectItem>
                      <SelectItem value="weekend">This Weekend</SelectItem>
                      <SelectItem value="month">This Month</SelectItem>
                    </SelectContent>
                  </Select>

                  <Button type="submit" className="px-6 rounded-xl font-semibold">
                    Search
                  </Button>
                </form>
              </div>

              {/* Hero Visual Banner (Right Column on Desktop) */}
              <div className="hidden lg:block lg:col-span-5">
                <div className="relative overflow-hidden rounded-3xl shadow-2xl border border-border/50 aspect-[4/3]">
                  <img
                    src="https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1000&q=80"
                    alt="Live stadium concert atmosphere"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-indigo-950/70 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-xl bg-background/90 backdrop-blur px-4 py-3 text-xs font-medium shadow">
                    <span>🔥 50,000+ tickets booked this month</span>
                    <Badge className="bg-primary text-primary-foreground">Live</Badge>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. BROWSE BY CATEGORY */}
        <section id="categories" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Browse by Category</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Explore curated experiences tailored to your interests
              </p>
            </div>
            <a
              href="#all-categories"
              className="text-sm font-semibold text-primary hover:underline inline-flex items-center gap-1"
            >
              View all categories <ArrowRight className="h-4 w-4" />
            </a>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {CATEGORIES.map((cat) => {
              const IconComponent = CATEGORY_ICONS[cat.icon] || Music;
              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => onSelectCategory(cat.name)}
                  className="group flex flex-col items-center justify-center rounded-2xl border border-border bg-card p-6 text-center shadow-xs transition-all hover:-translate-y-1 hover:border-primary/50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div
                    className={`mb-3 flex h-12 w-12 items-center justify-center rounded-xl ${cat.bg} transition-transform group-hover:scale-110`}
                  >
                    <IconComponent className="h-6 w-6" />
                  </div>
                  <span className="font-semibold text-sm text-card-foreground">{cat.name}</span>
                  <span className="text-xs text-muted-foreground mt-0.5">{cat.count}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 4. FEATURED EVENTS */}
        <section id="featured" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Featured Events</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Handpicked experiences happening across major cities
              </p>
            </div>

            <div className="flex items-center gap-2">
              {[
                { id: "all", label: "All" },
                { id: "this-week", label: "This Week" },
                { id: "free", label: "Free" },
              ].map((tab) => (
                <Button
                  key={tab.id}
                  type="button"
                  size="sm"
                  variant={activeFilter === tab.id ? "default" : "outline"}
                  onClick={() => setActiveFilter(tab.id)}
                  className="rounded-full px-4"
                >
                  {tab.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredFeatured.map((event) => {
              const isSoldOut = event.status === "Sold Out";
              const isSaved = Boolean(wishlist[event.id]);

              return (
                <Card
                  key={event.id}
                  className="overflow-hidden rounded-2xl border-border bg-card shadow-sm transition-all hover:shadow-md flex flex-col"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
                    <img
                      src={event.image}
                      alt={event.title}
                      className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                    />
                    <Badge className="absolute top-3 left-3 bg-background/90 text-foreground backdrop-blur hover:bg-background">
                      {event.category}
                    </Badge>

                    <div className="absolute top-3 right-3 flex items-center gap-2">
                      <Badge
                        variant={isSoldOut ? "destructive" : "secondary"}
                        className="backdrop-blur"
                      >
                        {event.status}
                      </Badge>
                      <button
                        type="button"
                        aria-label="Save event to wishlist"
                        aria-pressed={isSaved}
                        onClick={() => toggleWishlist(event.id)}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-background/85 text-foreground backdrop-blur transition hover:bg-background"
                      >
                        <Heart
                          className={`h-4 w-4 ${isSaved ? "fill-rose-500 text-rose-500" : ""}`}
                        />
                      </button>
                    </div>
                  </div>

                  <CardContent className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1.5">
                        <h3 className="font-bold text-lg leading-snug">{event.title}</h3>
                        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Calendar className="h-3.5 w-3.5 text-primary" />
                          {event.date}
                        </p>
                        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <MapPin className="h-3.5 w-3.5 text-primary" />
                          {event.location}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="block text-[11px] uppercase tracking-wider text-muted-foreground">
                          From
                        </span>
                        <span className="text-lg font-extrabold text-primary">
                          {event.price === 0 ? "Free" : `₹${event.price}`}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-border">
                      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Users className="h-3.5 w-3.5" />
                        {event.attending}
                      </span>

                      <Button
                        size="sm"
                        disabled={isSoldOut}
                        onClick={() => onBookEvent(event)}
                        className="rounded-lg gap-1.5"
                      >
                        {isSoldOut ? (
                          "Sold Out"
                        ) : (
                          <>
                            Book Tickets <ArrowRight className="h-3.5 w-3.5" />
                          </>
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* 5. POPULAR THIS WEEKEND */}
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold tracking-tight">Popular This Weekend</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Trending events with high booking momentum
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {WEEKEND_EVENTS.map((item) => (
              <Card key={item.id} className="overflow-hidden rounded-2xl border-border shadow-xs">
                <div className="relative aspect-[16/9] overflow-hidden">
                  <img src={item.image} alt={item.title} className="h-full w-full object-cover" />
                  <Badge className="absolute top-3 left-3 bg-amber-500 text-white hover:bg-amber-500 gap-1">
                    <Flame className="h-3 w-3" /> Trending
                  </Badge>
                </div>
                <CardContent className="p-5 space-y-3">
                  <p className="text-xs font-medium text-primary">{item.date}</p>
                  <h3 className="font-bold text-base line-clamp-1">{item.title}</h3>
                  <p className="text-xs text-muted-foreground">{item.venue}</p>
                  <div className="flex items-center justify-between pt-2 border-t border-border">
                    <span className="font-bold text-base">₹{item.price.toLocaleString("en-IN")}</span>
                    <Button size="sm" onClick={() => onBookEvent(item)}>
                      Book Now
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* 6. WHY CHOOSE EVENTPASS */}
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-border bg-muted/40 p-6 sm:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-4 space-y-2">
                <span className="text-xs font-bold tracking-wider uppercase text-primary">
                  Why Choose EventPass?
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  A Better Way to Experience Events
                </h2>
              </div>

              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Zap className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm">Instant Booking</h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      Secure & fast ticket booking with QR delivery in just a few clicks.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm">Trusted & Secure</h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      Verified organizers and protected payments with zero hidden fees.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600">
                    <Headphones className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm">24/7 Support</h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      Dedicated assistance whenever you need help with bookings or transfers.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. CTA BANNER */}
        <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-10 sm:px-12 text-primary-foreground shadow-lg flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-1.5 text-center sm:text-left">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Ready to explore amazing events?
              </h2>
              <p className="text-sm text-primary-foreground/85">
                Join thousands of event lovers and never miss out on live experiences.
              </p>
            </div>
            <Button
              size="lg"
              variant="secondary"
              className="rounded-xl font-semibold shrink-0 gap-1.5"
            >
              Get Started <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </section>
      </main>

      {/* 8. FOOTER */}
      <footer className="border-t border-border bg-card text-card-foreground">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
            <div className="lg:col-span-2 space-y-3">
              <div className="flex items-center gap-2 font-bold text-lg">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Ticket className="h-4 w-4" />
                </span>
                <span>EventPass</span>
              </div>
              <p className="text-sm text-muted-foreground max-w-xs">
                Events. Made Easy. Discover, book, and experience live events across India.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-sm mb-3">Quick Links</h3>
              <ul className="space-y-2 text-xs text-muted-foreground">
                <li><a href="#featured" className="hover:text-foreground">Explore Events</a></li>
                <li><a href="/bookings" className="hover:text-foreground">My Bookings</a></li>
                <li><a href="/help" className="hover:text-foreground">Help Center</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-sm mb-3">Categories</h3>
              <ul className="space-y-2 text-xs text-muted-foreground">
                <li><a href="#categories" className="hover:text-foreground">Music</a></li>
                <li><a href="#categories" className="hover:text-foreground">Sports</a></li>
                <li><a href="#categories" className="hover:text-foreground">Comedy</a></li>
                <li><a href="#categories" className="hover:text-foreground">Arts</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-sm mb-3">Support</h3>
              <ul className="space-y-2 text-xs text-muted-foreground">
                <li><a href="/contact" className="hover:text-foreground">Contact Us</a></li>
                <li><a href="/faqs" className="hover:text-foreground">FAQs</a></li>
                <li><a href="/terms" className="hover:text-foreground">Terms & Conditions</a></li>
                <li><a href="/privacy" className="hover:text-foreground">Privacy Policy</a></li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
            <p>© 2026 EventPass. All rights reserved.</p>
            <p>Built with ❤️ for event lovers</p>
          </div>
        </div>
      </footer>
    </div>
  );
}