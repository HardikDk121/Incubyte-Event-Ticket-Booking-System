import { useState, useEffect, useCallback } from "react";
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import HomePage from "./pages/HomePage";
import AuthPage from "./pages/AuthPage";
import MyBookingsPage from "./pages/MyBookingsPage";
import AdminEventsPage from "./pages/AdminEventsPage";
import ProtectedRoute from "./components/ProtectedRoute";
import NotFoundPage from "./pages/NotFoundPage";
import {
  getStoredAuth,
  setStoredAuth,
  clearStoredAuth,
  loginUser,
  registerUser,
  fetchEvents,
  searchEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  addEventSeats,
  bookEventTickets,
  fetchMyBookings,
  cancelBooking,
} from "./lib/api";

export function AppRoutes({ user: controlledUser, onAuthChange }) {
  const [internalUser, setInternalUser] = useState(() => getStoredAuth().user);
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  const navigate = useNavigate();
  const currentUser = controlledUser !== undefined ? controlledUser : internalUser;

  const updateUser = useCallback(
    (nextUser, token = null) => {
      if (nextUser && token) {
        setStoredAuth({ token, user: nextUser });
      } else if (!nextUser) {
        clearStoredAuth();
      }
      setInternalUser(nextUser);
      onAuthChange?.(nextUser);
    },
    [onAuthChange]
  );

  const handleApiError = useCallback(
    (err) => {
      if (err?.status === 401) {
        updateUser(null);
        setEvents([]);
        setBookings([]);
        navigate("/login");
      }
    },
    [navigate, updateUser]
  );

  const loadEvents = useCallback(async () => {
    try {
      const data = await fetchEvents();
      if (Array.isArray(data)) {
        setEvents(data);
      }
    } catch (err) {
      handleApiError(err);
    }
  }, [handleApiError]);

  const loadBookings = useCallback(async () => {
    if (!currentUser) {
      setBookings([]);
      return;
    }
    try {
      const data = await fetchMyBookings();
      if (Array.isArray(data)) {
        setBookings(data);
      }
    } catch (err) {
      handleApiError(err);
    }
  }, [currentUser, handleApiError]);

  useEffect(() => {
    if (currentUser) {
      loadEvents();
      loadBookings();
    } else {
      setEvents([]);
      setBookings([]);
    }
  }, [currentUser, loadEvents, loadBookings]);

  const handleLogin = async ({ email, password }) => {
    setAuthLoading(true);
    setAuthError("");
    try {
      const { token, user } = await loginUser({ email, password });
      updateUser(user, token);
      navigate(user.role === "ADMIN" ? "/admin" : "/");
    } catch (err) {
      setAuthError(err.message || "Invalid email or password");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegister = async ({ name, email, password, role }) => {
    setAuthLoading(true);
    setAuthError("");
    try {
      const { token, user } = await registerUser({ name, email, password, role });
      updateUser(user, token);
      navigate(user.role === "ADMIN" ? "/admin" : "/");
    } catch (err) {
      setAuthError(err.message || "Registration failed");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    updateUser(null);
    setEvents([]);
    setBookings([]);
    navigate("/login");
  };

  const handleSearch = async (filters) => {
    try {
      const data = await searchEvents(filters);
      if (Array.isArray(data)) {
        setEvents(data);
      }
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleConfirmBooking = async ({ eventId, tickets }) => {
    try {
      await bookEventTickets(eventId, tickets);
      await Promise.all([loadEvents(), loadBookings()]);
    } catch (err) {
      handleApiError(err);
      throw err;
    }
  };

  const handleCancelBooking = async (bookingId) => {
    try {
      await cancelBooking(bookingId);
      await Promise.all([loadBookings(), loadEvents()]);
    } catch (err) {
      handleApiError(err);
      throw err;
    }
  };

  const handleCreateEvent = async (payload) => {
    try {
      await createEvent(payload);
      await loadEvents();
    } catch (err) {
      handleApiError(err);
      throw err;
    }
  };

  const handleUpdateEvent = async (eventId, updates) => {
    try {
      await updateEvent(eventId, updates);
      await loadEvents();
    } catch (err) {
      handleApiError(err);
      throw err;
    }
  };

  const handleDeleteEvent = async (eventId) => {
    try {
      await deleteEvent(eventId);
      await loadEvents();
    } catch (err) {
      handleApiError(err);
      throw err;
    }
  };

  const handleAddSeats = async (eventId, seats) => {
    try {
      await addEventSeats(eventId, seats);
      await loadEvents();
    } catch (err) {
      handleApiError(err);
      throw err;
    }
  };

  return (
    <Routes>
      <Route
        path="/"
        element={
          <HomePage
            user={currentUser}
            events={events}
            onLogout={handleLogout}
            onSearch={handleSearch}
            onConfirmBooking={handleConfirmBooking}
          />
        }
      />
      <Route
        path="/login"
        element={
          <AuthPage
            onLogin={handleLogin}
            onRegister={handleRegister}
            isLoading={authLoading}
            error={authError}
          />
        }
      />
      <Route
        path="/bookings"
        element={
          <ProtectedRoute user={currentUser}>
            <MyBookingsPage
              user={currentUser}
              bookings={bookings}
              onLogout={handleLogout}
              onCancelBooking={handleCancelBooking}
            />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute user={currentUser} requiredRole="ADMIN">
            <AdminEventsPage
              user={currentUser}
              events={events}
              onLogout={handleLogout}
              onCreateEvent={handleCreateEvent}
              onUpdateEvent={handleUpdateEvent}
              onDeleteEvent={handleDeleteEvent}
              onAddSeats={handleAddSeats}
            />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
