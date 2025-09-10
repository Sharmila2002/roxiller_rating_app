// src/pages/Register.tsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NAME_MIN = 20;
const NAME_MAX = 60;
const ADDRESS_MAX = 400;

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const nameValid = name.length >= NAME_MIN && name.length <= NAME_MAX;
  const addressValid = address.length <= ADDRESS_MAX;
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const passwordValid =
    password.length >= 8 &&
    password.length <= 16 &&
    /[A-Z]/.test(password) &&
    /[^A-Za-z0-9]/.test(password);

  const formValid = nameValid && addressValid && emailValid && passwordValid;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formValid) return;
    setErr(null);
    setLoading(true);
    try {
      await register({ name, email, password, address });
      navigate("/"); // go to dashboard after auto-login
    } catch (e: any) {
      setErr(e.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-2xl font-semibold text-gray-800 text-center">Create your account</h1>
        <p className="text-sm text-gray-500 text-center mt-1">Rate stores and share your experience</p>

        {err && <div className="mt-4 text-sm text-red-600 text-center">{err}</div>}

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              required
            />
            <div className="mt-1 text-xs text-gray-500">
              {name.length}/{NAME_MAX} chars (min {NAME_MIN})
              {!nameValid && name.length > 0 && (
                <span className="text-red-600 ml-2">Name must be {NAME_MIN}-{NAME_MAX} characters</span>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              required
            />
            {!emailValid && email.length > 0 && (
              <div className="mt-1 text-xs text-red-600">Please enter a valid email</div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Address</label>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Your address (max 400 characters)"
              rows={3}
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              required
            />
            <div className="mt-1 text-xs text-gray-500">
              {address.length}/{ADDRESS_MAX}
              {!addressValid && (
                <span className="text-red-600 ml-2">Address must be ≤ {ADDRESS_MAX} characters</span>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Password</label>
            <div className="mt-1 relative">
              <input
                type={showPwd ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="8–16 chars, 1 uppercase, 1 special"
                className="block w-full rounded-lg border border-gray-300 px-3 py-2 pr-10 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                required
              />
              <button
                type="button"
                onClick={() => setShowPwd((s) => !s)}
                className="absolute inset-y-0 right-0 px-3 text-sm text-gray-500 hover:text-gray-700"
                aria-label="Toggle password visibility"
              >
                {showPwd ? "Hide" : "Show"}
              </button>
            </div>
            <ul className="mt-2 text-xs space-y-1">
              <li className={password.length >= 8 && password.length <= 16 ? "text-green-600" : "text-gray-500"}>
                • 8–16 characters
              </li>
              <li className={/[A-Z]/.test(password) ? "text-green-600" : "text-gray-500"}>• At least 1 uppercase</li>
              <li className={/[^A-Za-z0-9]/.test(password) ? "text-green-600" : "text-gray-500"}>
                • At least 1 special character
              </li>
            </ul>
          </div>

          <button
            type="submit"
            disabled={!formValid || loading}
            className={`w-full py-2 rounded-lg font-medium transition ${
              !formValid || loading
                ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                : "bg-indigo-600 text-white hover:bg-indigo-700"
            }`}
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-sm text-center text-gray-600">
          Already have an account?{" "}
          <Link to="/login" className="text-indigo-600 hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
