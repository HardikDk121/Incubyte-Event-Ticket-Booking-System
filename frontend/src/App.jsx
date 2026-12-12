import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import HomePage from "./pages/HomePage";
import AuthPage from "./pages/AuthPage";
import MyBookingsPage from "./pages/MyBookingsPage";
import AdminEventsPage from "./pages/AdminEventsPage";
import ProtectedRoute from "./components/ProtectedRoute";

export function AppRoutes({ user: controlledUser, onAuthChange }) {
  const [internalUser, setInternalUser] = useState(null);
  const navigate = useNavigate();

  const currentUser = controlledUser !== undefined ? controlledUser : internalUser;

  const updateUser = (nextUser) => {
    setInternalUser(nextUser);
    onAuthChange?.(nextUser);
  };

  const handleLogin = ({ email }) => {
    const role = email.toLowerCase().includes("admin") ? "ADMIN" : "USER";
    updateUser({ id: "demo-id", name: email.split("@")[0], email, role });
    navigate(role === "ADMIN" ? "/admin" : "/");
  };

  const handleRegister = ({ name, email, role }) => {
    updateUser({ id: "demo-id", name, email, role });
    navigate(role === "ADMIN" ? "/admin" : "/");
  };

  const handleLogout = () => {
    updateUser(null);
    navigate("/login");
  };

  return (
    <Routes>
      <Route
        path="/"
        element={<HomePage user={currentUser} onLogout={handleLogout} />}
      />
      <Route
        path="/login"
        element={<AuthPage onLogin={handleLogin} onRegister={handleRegister} />}
      />
      <Route
        path="/bookings"
        element={
          <ProtectedRoute user={currentUser}>
            <MyBookingsPage user={currentUser} onLogout={handleLogout} />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute user={currentUser} requiredRole="ADMIN">
            <AdminEventsPage user={currentUser} onLogout={handleLogout} />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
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
