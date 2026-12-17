import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext";

export default function GuestRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return null;

  if (user) {
    const from = (location.state as { from?: string } | null)?.from ?? "/result";
    return <Navigate to={from} replace />;
  }

  return <Outlet />;
}