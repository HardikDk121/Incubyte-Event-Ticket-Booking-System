const rawApiUrl = import.meta.env?.VITE_API_URL || "/api";
const API_BASE_URL = rawApiUrl.replace(/\/+$/, "");
export const STORAGE_KEYS = {
  TOKEN: "eventpass_token",
  USER: "eventpass_user",
};

export function getStoredAuth() {
  try {
    const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
    const rawUser = localStorage.getItem(STORAGE_KEYS.USER);
    const user = rawUser ? JSON.parse(rawUser) : null;
    if (token && user) {
      return { token, user };
    }
  } catch {
    // Ignore malformed storage entries
  }
  return { token: null, user: null };
}

export function setStoredAuth({ token, user }) {
  localStorage.setItem(STORAGE_KEYS.TOKEN, token);
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
}

export function clearStoredAuth() {
  localStorage.removeItem(STORAGE_KEYS.TOKEN);
  localStorage.removeItem(STORAGE_KEYS.USER);
}

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const error = new Error(
      data?.message || `Request failed with status ${response.status}`
    );
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

// Auth
export const loginUser = (credentials) =>
  apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });

export const registerUser = (payload) =>
  apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });

// Events
export const fetchEvents = () => apiRequest("/events");

export const searchEvents = (filters = {}) => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "" && value !== "All") {
      params.set(key, String(value));
    }
  });
  const qs = params.toString();
  return apiRequest(qs ? `/events/search?${qs}` : "/events/search");
};

export const createEvent = (payload) =>
  apiRequest("/events", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const updateEvent = (eventId, updates) =>
  apiRequest(`/events/${eventId}`, {
    method: "PUT",
    body: JSON.stringify(updates),
  });

export const deleteEvent = (eventId) =>
  apiRequest(`/events/${eventId}`, {
    method: "DELETE",
  });

export const addEventSeats = (eventId, seats) =>
  apiRequest(`/events/${eventId}/add-seats`, {
    method: "POST",
    body: JSON.stringify({ seats: Number(seats) }),
  });

// Bookings
export const bookEventTickets = (eventId, tickets) =>
  apiRequest(`/events/${eventId}/book`, {
    method: "POST",
    body: JSON.stringify({ tickets: Number(tickets) }),
  });

export const fetchMyBookings = () => apiRequest("/bookings/me");

export const cancelBooking = (bookingId) =>
  apiRequest(`/bookings/${bookingId}/cancel`, {
    method: "POST",
  });
