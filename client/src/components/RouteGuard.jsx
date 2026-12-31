import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RouteGuard({ children, admin = false }) {
  const { user, loading, transitioning } = useAuth();
  const location = useLocation();
  if (loading) return <div className="loading">Loading your space…</div>;
  if (transitioning) return <div className="loading" role="status" aria-live="polite">Preparing your dashboard…</div>;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (admin && user.role !== "admin") return <Navigate to="/" replace />;
  return children;
}
