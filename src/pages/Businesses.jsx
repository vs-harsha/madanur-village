// src/pages/Businesses.jsx
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCollection } from "../hooks/useCollection";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../assets/translations";

const BUSINESS_EMOJIS = ["🌾", "🛕", "🧵", "🏪", "🍱", "🏗️"];
const BUSINESS_DESCS = [
  "Local farmers growing paddy, groundnut, and chilli. Supplying to markets across Prakasam district.",
  "Fresh jasmine, marigold, and rose garlands — available daily at the temple entrance from early morning.",
  "Handloom weaving passed down through generations. Producing sarees and fabrics with traditional motifs.",
  "Your daily needs — groceries, provisions, and household essentials right in the heart of Madanur.",
  "Authentic Andhra breakfasts — idly, dosa, pongal, and upma — served fresh every morning.",
  "Local suppliers of bricks, cement, and construction materials supporting village development.",
];

export default function Businesses() {
  const { lang } = useLanguage();
  const { isAdmin } = useAuth();
  const { items: customBusinesses } = useCollection("businesses");
  const T = t[lang];

  const defaultBusinesses = [0, 1, 2, 3, 4, 5].map((i) => ({
    emoji:    BUSINESS_EMOJIS[i],
    name:     T[`business_${i}_name`],
    category: T[`business_${i}_cat`],
    desc:     BUSINESS_DESCS[i],
  }));
  const BUSINESSES = [...customBusinesses, ...defaultBusinesses];

  return (
    <div className="min-h-screen text-slate-900">
      <Navbar />

      {/* Hero */}
      <section className="pt-28 pb-10 px-6 border-b border-slate-200/70 bg-white/60 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto">
          <p className="font-body text-sky-600 text-xs uppercase tracking-[0.3em] mb-3">{T.businesses_badge}</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-slate-900 mb-4">{T.businesses_title}</h1>
          <div className="w-16 h-0.5 bg-sky-500 mb-6" />
          <p className="font-body text-slate-600 text-base max-w-2xl leading-relaxed">{T.businesses_body}</p>
        </div>
      </section>

      {/* Business grid */}
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {BUSINESSES.map(({ emoji, category, name, desc, mapLink }, i) => (
              <div
                key={name}
                className="group glass-card rounded-2xl p-7 opacity-0 animate-fade-up flex flex-col justify-between"
                style={{ animationDelay: `${i * 90}ms` }}
              >
                <div>
                  <div className="flex items-start justify-between mb-4">
                    <span className="text-4xl inline-block group-hover:scale-110 group-active:scale-110 transition-transform duration-300">{emoji}</span>
                    <span className="font-body text-xs text-sky-700 glass-pill px-3 py-1 rounded-full">
                      {category}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900 mb-3">{name}</h3>
                  <div className="w-10 h-0.5 bg-sky-500 mb-3 group-hover:w-16 group-active:w-16 transition-all duration-300" />
                  <p className="font-body text-slate-600 text-sm leading-relaxed">{desc}</p>
                </div>
                {mapLink && (
                  <a
                    href={mapLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 mt-4 text-xs font-body font-semibold text-sky-600 hover:text-sky-700 glass-pill px-3 py-1.5 rounded-full w-fit glass-touch"
                  >
                    📍 View Location →
                  </a>
                )}
              </div>
            ))}
          </div>

          {/* CTA to add business */}
          <div className="mt-16 text-center glass-panel rounded-3xl p-10">
            <div className="text-4xl mb-4">🏪</div>
            <h3 className="font-display text-2xl font-bold text-slate-900 mb-3">{T.businesses_cta_title}</h3>
            <p className="font-body text-slate-600 text-sm mb-2">{T.businesses_cta_body}</p>
            <p className="font-body text-slate-400 text-xs">{T.businesses_cta_sub}</p>
            {isAdmin && (
              <Link
                to="/admin"
                className="inline-block mt-5 bg-sky-600 hover:bg-sky-500 text-white font-body font-semibold text-xs px-5 py-2.5 rounded-full glass-touch"
              >
                + Add Business in Admin Portal
              </Link>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
