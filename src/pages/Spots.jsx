// src/pages/Spots.jsx
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { spotsHeroImage } from "../assets/images";
import { useCollection } from "../hooks/useCollection";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../assets/translations";

export default function Spots() {
  const { lang } = useLanguage();
  const { items: customSpots } = useCollection("spots");
  const T = t[lang];

  const defaultSpots = [
    { src: "/images/spot-1.png", label: T.spot_1_label, desc: T.spot_1_desc },
    { src: "/images/spot-2.png", label: T.spot_2_label, desc: T.spot_2_desc },
    { src: "/images/spot-3.png", label: T.spot_3_label, desc: T.spot_3_desc },
    { src: "/images/spot-4.png", label: T.spot_4_label, desc: T.spot_4_desc },
    { src: "/images/spot-5.png", label: T.spot_5_label, desc: T.spot_5_desc },
    { src: "/images/spot-6.png", label: T.spot_6_label, desc: T.spot_6_desc },
  ];
  const spots = [...customSpots, ...defaultSpots];

  return (
    <div className="min-h-screen text-slate-900">
      <Navbar />

      {/* Hero */}
      <section
        className="relative h-72 md:h-96 flex items-end overflow-hidden"
        style={{
          backgroundImage: `url('${spotsHeroImage}')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundColor: "#0c2942",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/35 to-transparent" />
        <div className="relative max-w-6xl mx-auto px-6 pb-10 w-full">
          <p className="font-body text-sky-200 text-xs uppercase tracking-[0.3em] mb-2">{T.spots_badge}</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white">{T.spots_hero_title}</h1>
        </div>
      </section>

      {/* Intro */}
      <section className="py-12 px-6">
        <div className="max-w-3xl mx-auto text-center glass-panel rounded-3xl p-8">
          <p className="font-body text-sky-600 text-xs uppercase tracking-[0.25em] mb-3">{T.spots_section_label}</p>
          <h2 className="font-display text-3xl font-bold text-slate-900 mb-4">{T.spots_section_title}</h2>
          <div className="w-12 h-0.5 bg-sky-500 mx-auto mb-5" />
          <p className="font-body text-slate-600 text-base leading-relaxed">{T.spots_section_body}</p>
        </div>
      </section>

      {/* Spots grid */}
      <section className="py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {spots.map(({ src, label, desc, mapLink }, i) => (
              <div
                key={i}
                className="group glass-card rounded-2xl overflow-hidden opacity-0 animate-fade-up flex flex-col"
                style={{ animationDelay: `${i * 90}ms` }}
              >
                {/* Photo */}
                <div className="relative h-52 overflow-hidden bg-sky-50">
                  <img
                    src={src}
                    alt={label}
                    className="w-full h-full object-cover group-hover:scale-105 group-active:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      e.target.style.display = "none";
                      e.target.nextSibling.style.display = "flex";
                    }}
                  />
                  <div className="absolute inset-0 hidden flex-col items-center justify-center gap-2 bg-sky-50">
                    <span className="text-5xl opacity-30">🌿</span>
                    <p className="font-body text-sky-700 text-xs text-center px-4">
                      Add public/images/spot-{i + 1}.png
                    </p>
                  </div>
                </div>

                {/* Info */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900 mb-2">{label}</h3>
                    <div className="w-8 h-0.5 bg-sky-500 mb-3" />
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
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-6">
        <div className="max-w-xl mx-auto text-center glass-panel rounded-3xl p-10">
          <div className="text-4xl mb-4">📸</div>
          <h3 className="font-display text-2xl font-bold text-slate-900 mb-3">{T.spots_cta_title}</h3>
          <p className="font-body text-slate-600 text-sm">{T.spots_cta_body}</p>
        </div>
      </section>

      <Footer />
    </div>
  );
}
