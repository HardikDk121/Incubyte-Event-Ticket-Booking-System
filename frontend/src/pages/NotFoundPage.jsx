import { Link } from "react-router-dom";
import { Ticket, Compass, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#f8f9ff] text-[#0b1c30] flex flex-col antialiased">
      {/* Minimal Brand Header */}
      <header className="w-full bg-white border-b border-[#c7c4d8]/60 h-16 flex items-center">
        <div className="max-w-7xl mx-auto px-4 md:px-6 w-full flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#4f46e5] text-white">
              <Ticket className="h-4 w-4" />
            </span>
            <span className="text-lg font-bold text-[#0b1c30] tracking-tight">
              EventPass
            </span>
          </Link>
        </div>
      </header>

      {/* Centered 404 Content */}
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white border border-[#c7c4d8] rounded-2xl p-8 md:p-10 text-center shadow-xs">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e2dfff] text-[#3525cd]">
            <Compass className="h-7 w-7" />
          </div>

          <p className="text-sm font-bold tracking-widest uppercase text-[#4f46e5] mb-1">
            404
          </p>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#0b1c30] mb-2">
            Page Not Found
          </h1>
          <p className="text-sm text-[#464555] mb-7 leading-relaxed">
            The page you are looking for doesn&apos;t exist, may have moved, or the link is broken.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button
              asChild
              className="w-full sm:w-auto rounded-lg bg-[#4f46e5] hover:bg-[#3525cd] text-white gap-2"
            >
              <Link to="/">
                <ArrowLeft className="h-4 w-4" />
                Back to Events
              </Link>
            </Button>

            <Button
              asChild
              variant="outline"
              className="w-full sm:w-auto rounded-lg border-[#c7c4d8] text-[#0b1c30] hover:bg-[#eff4ff]"
            >
              <Link to="/bookings">My Bookings</Link>
            </Button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-[#eff4ff] border-t border-[#c7c4d8] py-6 text-center text-xs text-[#464555]">
        © 2026 EventPass. All rights reserved.
      </footer>
    </div>
  );
}
