// src/pages/Login.jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login, resetPassword } = useAuth();
  const navigate  = useNavigate();

  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [error,    setError]    = useState("");
  const [info,     setInfo]     = useState("");
  const [loading,  setLoading]  = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      const messages = {
        "auth/invalid-credential":    "Invalid email or password.",
        "auth/too-many-requests":     "Too many attempts. Try again later.",
        "auth/user-not-found":        "No account found with this email.",
        "auth/wrong-password":        "Incorrect password.",
      };
      setError(messages[err.code] || "Failed to login. Please try again.");
    }
    setLoading(false);
  };

  const handleResetPassword = async () => {
    setError("");
    setInfo("");
    if (!email.trim()) {
      setError("Enter your email address first to receive a password reset link.");
      return;
    }
    try {
      await resetPassword(email.trim());
      setInfo("Password reset link sent! Check your email inbox.");
    } catch {
      setError("Could not send reset email. Make sure the account exists.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden text-slate-900">
      {/* Card */}
      <div className="relative w-full max-w-md animate-fade-up">
        {/* Glassmorphism card */}
        <div className="glass-panel rounded-3xl p-8">

          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="font-display text-3xl font-bold text-slate-900 mb-1">
              Members Login
            </h1>
            <p className="font-telugu text-sky-700 text-sm">
              మడనూరు గ్రామం — Our Village, Our Pride
            </p>
          </div>

          {/* Error / Info */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm font-body px-4 py-3 rounded-xl mb-6 flex items-center gap-2">
              <span>⚠️</span> {error}
            </div>
          )}
          {info && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-body px-4 py-3 rounded-xl mb-6 flex items-center gap-2">
              <span>✅</span> {info}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block font-body text-slate-600 text-xs uppercase tracking-widest mb-2">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">✉️</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="you@example.com"
                  className="w-full glass-input rounded-xl pl-11 pr-4 py-3 font-body text-sm"
                />
              </div>
            </div>

            {/* Password */}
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
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">🔒</span>
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full glass-input rounded-xl pl-11 pr-12 py-3 font-body text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700 transition-colors"
                >
                  {showPass ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-sky-600 hover:bg-sky-500 text-white font-body font-semibold py-3.5 rounded-xl glass-touch disabled:opacity-60 disabled:cursor-not-allowed text-sm tracking-wide mt-2"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Signing in...
                </span>
              ) : "Sign In →"}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-px bg-slate-200" />
            <span className="font-body text-slate-400 text-xs">or</span>
            <div className="flex-1 h-px bg-slate-200" />
          </div>

          {/* Signup link */}
          <p className="text-center font-body text-slate-600 text-sm">
            New to Madanur?{" "}
            <Link to="/signup" className="text-sky-600 hover:text-sky-700 font-semibold transition-colors underline underline-offset-2">
              Create an account
            </Link>
          </p>

          {/* Guest access */}
          <div className="mt-4 text-center">
            <Link
              to="/"
              className="font-body text-slate-500 hover:text-sky-600 text-sm transition-colors"
            >
              👁️ Continue as Guest
            </Link>
          </div>
        </div>

        {/* Bottom tagline */}
        <p className="text-center font-body text-slate-400 text-xs mt-6">
          Prakasam District •{" "}
          <Link to="/admin-login" className="hover:text-sky-600 transition-colors cursor-pointer">
            Andhra Pradesh
          </Link>{" "}
          • India
        </p>
      </div>
    </div>
  );
}
