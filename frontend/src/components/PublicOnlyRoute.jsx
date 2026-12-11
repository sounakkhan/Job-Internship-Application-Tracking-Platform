import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function PublicOnlyRoute({ children }) {
  const { token, user } = useAuth();

  if (token && user) return <Navigate to="/dashboard" replace />;

  return children;
}
