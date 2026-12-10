// src/components/Footer.jsx
import { Link } from "react-router-dom";
import { useObject } from "../hooks/useCollection";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../assets/translations";

export default function Footer() {
  const { lang } = useLanguage();
  const { data: linksData } = useObject("siteLinks");
  const T = t[lang];

  const address = (lang === "en" && linksData?.address) || T.footer_address;
  const pin     = (lang === "en" && linksData?.pin) || T.footer_pin;
  const instagramUrl = linksData?.instagram || "https://www.instagram.com/Madanur_adda";
  const mapUrl       = linksData?.mapLink || "";

  const links = [
    ["/", T.nav_home], ["/temple", T.nav_temple], ["/spots", T.nav_spots],
    ["/history", T.nav_history], ["/festivals", T.nav_festivals], ["/businesses", T.nav_businesses],
    ["/feedback", T.nav_feedback],
  ];

  return (
    <footer className="bg-white/75 backdrop-blur-xl border-t border-slate-200/70 text-slate-600 py-12 mt-0">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* Brand */}
          <div>
            <div className="flex items-center mb-3">
              <span className="font-display font-bold text-slate-900 text-xl">Madanur</span>
            </div>
            <p className="font-telugu text-sky-700 text-sm mb-1">మదనూరు గ్రామం</p>
            <p className="font-body text-slate-500 text-xs">Prakasam District • Andhra Pradesh</p>
          </div>

          {/* Quick links */}
          <div>
            <p className="font-body font-semibold text-slate-900 text-xs uppercase tracking-widest mb-3">{T.footer_explore}</p>
            <div className="flex flex-col gap-2">
              {links.map(([to, label]) => (
                <Link key={to} to={to} className="font-body text-slate-600 text-sm hover:text-sky-600 transition-colors">
                  {label}
                </Link>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div>
            <p className="font-body font-semibold text-slate-900 text-xs uppercase tracking-widest mb-3">{T.footer_info}</p>
            <p className="font-body text-slate-600 text-sm">{address}</p>
            <p className="font-body text-slate-600 text-sm mb-4">{pin}</p>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-500 hover:from-purple-500 hover:to-pink-400 text-white text-xs font-body font-semibold px-4 py-2 rounded-full transition-all duration-300"
              >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </svg>
              {T.footer_follow}
              </a>
              {mapUrl && (
                <a
                  href={mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 glass-pill text-sky-700 hover:text-sky-800 text-xs font-body font-semibold px-4 py-2 rounded-full glass-touch"
                >
                  📍 Maps
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="h-px bg-slate-200/80 mb-4" />
        <p className="font-body text-slate-500 text-xs text-center">{T.footer_copy}</p>
        <p className="font-body text-sky-600 text-xs text-center mt-1">
          Developed by Nallapareddy's
          <Link
            to="/admin-login"
            title="Admin Portal"
            className="ml-2 text-slate-400/70 hover:text-sky-600 transition-colors"
          >
            •
          </Link>
        </p>
      </div>
    </footer>
  );
}

