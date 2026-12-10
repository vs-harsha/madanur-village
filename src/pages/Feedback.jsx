// src/pages/Feedback.jsx
import { useState } from "react";
import Navbar  from "../components/Navbar";
import Footer  from "../components/Footer";
import { useLanguage } from "../context/LanguageContext";
import { t }           from "../assets/translations";
import { useFeedback } from "../hooks/useFeedback";

function StarRating({ value, onChange }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          onMouseEnter={() => setHovered(star)}
          onMouseLeave={() => setHovered(0)}
          className="text-2xl transition-transform hover:scale-110 focus:outline-none"
        >
          <span className={(hovered || value) >= star ? "text-amber-400" : "text-gray-300"}>
            ★
          </span>
        </button>
      ))}
    </div>
  );
}

export default function Feedback() {
  const { lang }  = useLanguage();
  const T         = t[lang];
  const { addFeedback } = useFeedback();

  const [name,       setName]       = useState("");
  const [message,    setMessage]    = useState("");
  const [rating,     setRating]     = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [success,    setSuccess]    = useState(false);
  const [error,      setError]      = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!name.trim() || !message.trim()) {
      setError(T.feedback_error_fields);
      return;
    }
    setSubmitting(true);
    try {
      await addFeedback(name, message, rating);
      setName("");
      setMessage("");
      setRating(0);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 4000);
    } catch {
      setError(T.feedback_error);
    }
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen text-slate-900">
      <Navbar />

      {/* Hero */}
      <section className="pt-28 pb-12">
        <div className="max-w-2xl mx-auto px-6 text-center">
          <span className="inline-block glass-pill text-sky-700 font-body text-xs font-semibold uppercase tracking-widest px-4 py-1.5 rounded-full mb-4">
            {T.feedback_badge}
          </span>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-slate-900 mb-4">
            {T.feedback_title}
          </h1>
          <p className="font-body text-slate-600 text-base leading-relaxed">
            {T.feedback_sub}
          </p>
        </div>
      </section>

      {/* Form */}
      <section className="pb-24">
        <div className="max-w-xl mx-auto px-6">
          <div className="glass-panel rounded-3xl p-8">

            {success && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-body px-4 py-3 rounded-xl mb-6 flex items-center gap-2">
                ✅ {T.feedback_success}
              </div>
            )}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm font-body px-4 py-3 rounded-xl mb-6 flex items-center gap-2">
                ⚠️ {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Name */}
              <div>
                <label className="block font-body text-slate-600 text-xs uppercase tracking-widest mb-2">
                  {T.feedback_name_label}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={T.feedback_name_placeholder}
                  maxLength={80}
                  className="w-full glass-input rounded-xl px-4 py-3 font-body text-sm"
                />
              </div>

              {/* Rating */}
              <div>
                <label className="block font-body text-slate-600 text-xs uppercase tracking-widest mb-2">
                  {T.feedback_rating_label}
                </label>
                <StarRating value={rating} onChange={setRating} />
              </div>

              {/* Message */}
              <div>
                <label className="block font-body text-slate-600 text-xs uppercase tracking-widest mb-2">
                  {T.feedback_msg_label}
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={T.feedback_msg_placeholder}
                  rows={5}
                  maxLength={600}
                  className="w-full glass-input rounded-xl px-4 py-3 font-body text-sm resize-none"
                />
                <p className="text-right text-slate-400 text-xs mt-1">{message.length}/600</p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-sky-600/90 hover:bg-sky-500 backdrop-blur-md border border-sky-400/50 text-white font-body font-semibold py-3.5 rounded-xl transition-all duration-300 shadow-sm hover:shadow-md disabled:opacity-60 text-sm tracking-wide"
              >
                {submitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    {T.feedback_submitting}
                  </span>
                ) : T.feedback_submit}
              </button>
            </form>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
