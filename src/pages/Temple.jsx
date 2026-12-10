// src/pages/Temple.jsx
import Navbar  from "../components/Navbar";
import Footer  from "../components/Footer";
import { templeHeroImage, templeMainImage, templeGalleryImages } from "../assets/images";
import { useCollection, useObject } from "../hooks/useCollection";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../assets/translations";

export default function Temple() {
  const { lang } = useLanguage();
  const { items: customTemplePhotos } = useCollection("templePhotos");
  const { data: templeData } = useObject("templeInfo");
  const allTemplePhotos = [...customTemplePhotos, ...templeGalleryImages];
  const T = t[lang];

  const heroImg  = templeData?.heroImage || templeHeroImage;
  const mainImg  = templeData?.mainImage || templeMainImage;
  const name     = (lang === "en" && templeData?.name) || T.temple_name;
  const p1       = (lang === "en" && templeData?.p1) || T.temple_p1;
  const p2       = (lang === "en" && templeData?.p2) || T.temple_p2;
  const p3       = (lang === "en" && templeData?.p3) || T.temple_p3;
  const timings  = (lang === "en" && templeData?.timings) || T.temple_timings_value;
  const location = (lang === "en" && templeData?.location) || T.temple_location_value;
  const festival = (lang === "en" && templeData?.festival) || T.temple_festival_value;
  const mapLink  = templeData?.mapLink || "";

  return (
    <div className="min-h-screen text-slate-900">
      <Navbar />

      {/* Hero */}
      <section
        className="relative h-72 md:h-96 flex items-end overflow-hidden"
        style={{
          backgroundImage: `url('${heroImg}')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundColor: "#0c2942",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/35 to-transparent" />
        <div className="relative max-w-6xl mx-auto px-6 pb-10 w-full">
          <p className="font-body text-sky-200 text-xs uppercase tracking-[0.3em] mb-2">{T.temple_badge}</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white">{T.temple_hero_title}</h1>
        </div>
      </section>

      {/* Main content */}
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto glass-panel rounded-3xl p-8 sm:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">

            {/* Image */}
            <div className="group rounded-2xl overflow-hidden shadow-lg border border-white/80 glass-touch">
              <img
                src={mainImg}
                alt={name}
                className="w-full h-80 object-cover group-hover:scale-105 group-active:scale-105 transition-transform duration-500"
                onError={(e) => {
                  e.target.style.display = "none";
                  e.target.nextSibling.style.display = "flex";
                }}
              />
              <div className="hidden h-80 bg-sky-50 items-center justify-center flex-col gap-3">
                <span className="text-6xl">🛕</span>
                <p className="font-body text-slate-500 text-sm">Add public/images/temple.jpg</p>
              </div>
            </div>

            {/* Info */}
            <div>
              <h2 className="font-display text-3xl font-bold text-slate-900 mb-4">{name}</h2>
              <div className="w-12 h-0.5 bg-sky-500 mb-6" />

              <p className="font-body text-slate-600 text-sm leading-relaxed mb-4">{p1}</p>
              <p className="font-body text-slate-600 text-sm leading-relaxed mb-4">{p2}</p>
              <p className="font-body text-slate-600 text-sm leading-relaxed mb-8">{p3}</p>

              {/* Details */}
              <div className="space-y-3">
                <div className="flex items-start gap-3 glass-card rounded-xl p-3.5">
                  <span className="text-sky-600 mt-0.5 text-lg">🕐</span>
                  <div>
                    <p className="font-body font-semibold text-slate-900 text-sm">{T.temple_timings_label}</p>
                    <p className="font-body text-slate-600 text-sm">{timings}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 glass-card rounded-xl p-3.5">
                  <span className="text-sky-600 mt-0.5 text-lg">📍</span>
                  <div>
                    <p className="font-body font-semibold text-slate-900 text-sm">{T.temple_location_label}</p>
                    <p className="font-body text-slate-600 text-sm">{location}</p>
                    {mapLink && (
                      <a
                        href={mapLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block mt-1.5 text-xs font-body font-semibold text-sky-600 hover:text-sky-700 underline underline-offset-2"
                      >
                        Open in Google Maps →
                      </a>
                    )}
                  </div>
                </div>
                <div className="flex items-start gap-3 glass-card rounded-xl p-3.5">
                  <span className="text-sky-600 mt-0.5 text-lg">🎪</span>
                  <div>
                    <p className="font-body font-semibold text-slate-900 text-sm">{T.temple_festival_label}</p>
                    <p className="font-body text-slate-600 text-sm">{festival}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery row */}
      <section className="pb-20 px-6">
        <div className="max-w-6xl mx-auto">
          <h3 className="font-display text-2xl font-bold text-slate-900 mb-6">{T.temple_gallery_title}</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {allTemplePhotos.map(({ src, label }, i) => (
              <div
                key={i}
                className="group relative overflow-hidden rounded-2xl aspect-square glass-card opacity-0 animate-fade-up"
                style={{ animationDelay: `${i * 90}ms` }}
              >
                <img
                  src={src}
                  alt={label}
                  className="w-full h-full object-cover group-hover:scale-105 group-active:scale-105 transition-transform duration-500"
                  onError={(e) => { e.target.style.display = "none"; e.target.nextSibling.style.display = "flex"; }}
                />
                <div className="absolute inset-0 hidden items-center justify-center bg-sky-50">
                  <span className="text-3xl opacity-30">🛕</span>
                </div>
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent backdrop-blur-[2px] p-3 translate-y-0 sm:translate-y-full sm:group-hover:translate-y-0 group-active:translate-y-0 transition-transform duration-300">
                  <p className="font-body text-white text-xs font-semibold">{label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
