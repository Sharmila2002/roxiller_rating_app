import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

type Props = {
  role: "ADMIN" | "OWNER" | "USER";
  email: string;
};

export default function Navbar({ role, email }: Props) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <nav className="bg-white shadow-md fixed top-0 left-0 w-full z-10">
      <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
        {/* Logo */}
        <Link to="/" className="text-xl font-bold text-blue-600">
          StoreRatings
        </Link>

        {/* Links */}
        <div className="hidden md:flex space-x-6">
          {role === "ADMIN" && (
            <>
              <Link to="/admin/dashboard" className="hover:text-blue-600">Dashboard</Link>
              <Link to="/admin/users" className="hover:text-blue-600">Users</Link>
              <Link to="/admin/stores" className="hover:text-blue-600">Stores</Link>
            </>
          )}
          {role === "OWNER" && (
            <Link to="/owner/dashboard" className="hover:text-blue-600">Dashboard</Link>
          )}
          {role === "USER" && (
            <Link to="/stores" className="hover:text-blue-600">Stores</Link>
          )}
        </div>

        {/* Right section */}
        <div className="flex items-center space-x-3">
          <span className="text-sm text-gray-700">{email}</span>
          <button
            onClick={handleLogout}
            className="bg-blue-600 text-white px-3 py-1 rounded-md hover:bg-blue-700"
          >
            Logout
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button className="md:hidden" onClick={() => setOpen(!open)}>
          ☰
        </button>
      </div>

      {/* Mobile Dropdown */}
      {open && (
        <div className="md:hidden bg-gray-50 px-4 py-3 space-y-2 border-t">
          {role === "ADMIN" && (
            <>
              <Link to="/admin/dashboard" className="block">Dashboard</Link>
              <Link to="/admin/users" className="block">Users</Link>
              <Link to="/admin/stores" className="block">Stores</Link>
            </>
          )}
          {role === "OWNER" && (
            <Link to="/owner/dashboard" className="block">Dashboard</Link>
          )}
          {role === "USER" && (
            <Link to="/stores" className="block">Stores</Link>
          )}
        </div>
      )}
    </nav>
  );
}
