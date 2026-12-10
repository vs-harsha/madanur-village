// src/pages/AdminLogin.jsx
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ADMIN_EMAIL = "harshareddy7995133566@gmail.com";

export default function AdminLogin() {
  const { isAdmin, login, logout, resetPassword } = useAuth();
  const navigate = useNavigate();

  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [error,    setError]    = useState("");
  const [info,     setInfo]     = useState("");
  const [loading,  setLoading]  = useState(false);
  const [showPass, setShowPass] = useState(false);

  if (isAdmin) return <Navigate to="/admin" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const cred = await login(email.trim(), password);
      if (cred?.user?.email === ADMIN_EMAIL) {
        navigate("/admin");
      } else {
        await logout();
        setError("This account does not have admin access.");
      }
    } catch (err) {
      const messages = {
        "auth/invalid-credential":    "Wrong email or password (or account doesn't exist yet).",
        "auth/user-not-found":        "No Firebase account found with this email.",
        "auth/wrong-password":        "Incorrect password.",
        "auth/operation-not-allowed": "Email/Password sign-in is not enabled in Firebase Console.",
        "auth/too-many-requests":     "Too many attempts. Try again later.",
        "auth/network-request-failed":"Network error — check your internet connection.",
      };
      setError(messages[err.code] || `Login failed (${err.code || err.message}).`);
    }
    setLoading(false);
  };

  const handleResetPassword = async () => {
    setError("");
    setInfo("");
    if (!email.trim()) {
      setError("Enter your admin email first to receive a reset link.");
      return;
    }
    try {
      await resetPassword(email.trim());
      setInfo("Password reset link sent! Check your email inbox.");
    } catch {
      setError("Could not send reset email. Check the address and try again.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 text-slate-900">
      <div className="w-full max-w-md animate-fade-up">
        <div className="glass-panel rounded-3xl p-8">
          <div className="text-center mb-8">
            <span className="inline-block glass-pill text-sky-700 font-body text-xs font-semibold uppercase tracking-widest px-3.5 py-1 rounded-full mb-3">
              Restricted Access
            </span>
            <h1 className="font-display text-3xl font-bold text-slate-900 mb-1">
              Admin Portal Login
            </h1>
            <p className="font-body text-slate-500 text-xs">
              Madanur Village Management
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm font-body px-4 py-3 rounded-xl mb-5">
              ⚠️ {error}
            </div>
          )}
          {info && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-body px-4 py-3 rounded-xl mb-5">
              ✅ {info}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block font-body text-slate-600 text-xs uppercase tracking-widest mb-2">
                Admin Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="admin@example.com"
                className="w-full glass-input rounded-xl px-4 py-3 font-body text-sm"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block font-body text-slate-600 text-xs uppercase tracking-widest">
                  Password
                </label>
                <button
                  type="button"
                  onClick={handleResetPassword}
                  className="font-body text-xs text-sky-600 hover:text-sky-700 font-semibold"
                >
                  Forgot / Set Password?
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full glass-input rounded-xl px-4 pr-12 py-3 font-body text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700"
                >
                  {showPass ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-sky-600 hover:bg-sky-500 text-white font-body font-semibold py-3.5 rounded-xl glass-touch disabled:opacity-60 text-sm"
            >
              {loading ? "Verifying..." : "Enter Admin Portal →"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link to="/" className="font-body text-slate-500 hover:text-sky-600 text-xs transition-colors">
              ← Back to Madanur Village
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
