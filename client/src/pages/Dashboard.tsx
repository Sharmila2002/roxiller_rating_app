import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import AdminUsers from "./admin/AdminUsers";
import StoreOwnerDashboard from "./StoreOwnerDashboard";
// (you can make a simple UserDashboard.tsx for normal USERs)

export default function Dashboard() {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar role={user.role} email={user.email} />
      <div className="pt-16 px-6">
        {user.role === "ADMIN" && <AdminUsers />}
        {user.role === "OWNER" && <StoreOwnerDashboard />}
        {user.role === "USER" && <div>User Dashboard (ratings, profile etc)</div>}
      </div>
    </div>
  );
}
