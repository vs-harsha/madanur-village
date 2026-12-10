// src/pages/Admin.jsx
import { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useNews } from "../hooks/useNews";
import { useFeedback } from "../hooks/useFeedback";
import { useCollection, useObject, compressImageFile } from "../hooks/useCollection";
import { t } from "../assets/translations";
import { templeHeroImage, templeMainImage } from "../assets/images";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import NewsCard from "../components/NewsCard";

const NEWS_CATEGORIES = ["General", "Event", "Announcement", "Agriculture"];
const BUSINESS_EMOJIS = ["🏪", "🌾", "🛕", "🧵", "🍱", "🏗️", "💊", "🛠️", "🥛", "🚗"];

const TABS = [
  { id: "news",       label: "News",            icon: "📰" },
  { id: "businesses", label: "Businesses",      icon: "🏪" },
  { id: "temple",     label: "Temple",          icon: "🛕" },
  { id: "spots",      label: "Spots & Gallery", icon: "📍" },
  { id: "links",      label: "Info & Links",    icon: "🔗" },
  { id: "feedback",   label: "Feedback",        icon: "💬" },
];

/**
 * Shared image URL or file-upload input with live preview.
 */
function ImagePicker({ value, onChange, onError }) {
  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      onChange(dataUrl);
    } catch {
      onError("Could not process image file. Try another photo.");
    }
  };

  return (
    <div className="space-y-2.5">
      <input
        type="text"
        value={value.startsWith("data:") ? "" : value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Paste image URL (https://...) or upload below"
        className="w-full glass-input rounded-xl px-4 py-2.5 font-body text-sm"
      />
      <label className="flex items-center justify-center gap-2 glass-pill rounded-xl px-4 py-2.5 text-xs font-body font-semibold text-sky-700 cursor-pointer hover:border-sky-400 glass-touch">
        <span>📷</span> Upload Photo from Device
        <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
      </label>
      {value && (
        <div className="relative rounded-xl overflow-hidden border border-slate-200 h-36 bg-sky-50">
          <img src={value} alt="Preview" className="w-full h-full object-cover" />
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute top-2 right-2 bg-slate-900/70 text-white text-xs px-2.5 py-1 rounded-full hover:bg-red-600 transition-colors"
          >
            Clear
          </button>
        </div>
      )}
    </div>
  );
}

export default function Admin() {
  const { isAdmin, user } = useAuth();
  const { news, addNews, deleteNews, loading: newsLoading } = useNews();
  const { feedbacks, loading: fbLoading, deleteFeedback } = useFeedback();
  const { items: businesses, loading: bizLoading, addItem: addBusiness, deleteItem: deleteBusiness } = useCollection("businesses");
  const { items: templePhotos, loading: tpLoading, addItem: addTemplePhoto, updateItem: updateTemplePhoto, deleteItem: deleteTemplePhoto } = useCollection("templePhotos");
  const { items: spots, loading: spotsLoading, addItem: addSpot, deleteItem: deleteSpot } = useCollection("spots");
  const { items: gallery, loading: galLoading, addItem: addGallery, deleteItem: deleteGallery } = useCollection("gallery");
  const { data: templeData, save: saveTempleData } = useObject("templeInfo");
  const { data: linksData, save: saveLinksData }   = useObject("siteLinks");

  const [activeTab, setActiveTab] = useState("news");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: "", text: "" });

  // News state
  const [newsTitle, setNewsTitle] = useState("");
  const [newsBody, setNewsBody]   = useState("");
  const [newsCat, setNewsCat]     = useState("General");

  // Business state
  const [bizName, setBizName]   = useState("");
  const [bizCat, setBizCat]     = useState("");
  const [bizEmoji, setBizEmoji] = useState("🏪");
  const [bizDesc, setBizDesc]   = useState("");
  const [bizMap, setBizMap]     = useState("");

  // Temple photo state
  const [tpLabel, setTpLabel] = useState("");
  const [tpSrc, setTpSrc]     = useState("");
  const [editingPhotoId, setEditingPhotoId] = useState(null);
  const [editingPhotoLabel, setEditingPhotoLabel] = useState("");

  // Temple info & main photos state
  const [templeForm, setTempleForm] = useState({
    name:      t.en.temple_name,
    p1:        t.en.temple_p1,
    p2:        t.en.temple_p2,
    p3:        t.en.temple_p3,
    timings:   t.en.temple_timings_value,
    location:  t.en.temple_location_value,
    festival:  t.en.temple_festival_value,
    mapLink:   "",
    heroImage: templeHeroImage,
    mainImage: templeMainImage,
  });

  // Site links & info state
  const [linksForm, setLinksForm] = useState({
    instagram: "https://www.instagram.com/Madanur_adda",
    mapLink:   "",
    address:   t.en.footer_address,
    pin:       t.en.footer_pin,
  });

  useEffect(() => {
    if (templeData) {
      setTempleForm((prev) => ({ ...prev, ...templeData }));
    }
  }, [templeData]);

  useEffect(() => {
    if (linksData) {
      setLinksForm((prev) => ({ ...prev, ...linksData }));
    }
  }, [linksData]);

  // Spots & Gallery state
  const [mediaTarget, setMediaTarget] = useState("spots");
  const [mediaTitle, setMediaTitle]   = useState("");
  const [mediaDesc, setMediaDesc]     = useState("");
  const [mediaSrc, setMediaSrc]       = useState("");
  const [mediaMap, setMediaMap]       = useState("");

  if (!isAdmin) return <Navigate to="/" replace />;

  const notify = (type, text) => {
    setStatus({ type, text });
    if (type === "success") {
      setTimeout(() => setStatus({ type: "", text: "" }), 3500);
    }
  };

  const runAction = async (fn, successMsg) => {
    setStatus({ type: "", text: "" });
    setSubmitting(true);
    try {
      await fn();
      notify("success", successMsg);
    } catch {
      notify("error", "Action failed. Check Firebase rules or connection.");
    }
    setSubmitting(false);
  };

  const handleNewsSubmit = (e) => {
    e.preventDefault();
    if (!newsTitle.trim() || !newsBody.trim()) return notify("error", "Please fill in headline and content.");
    runAction(async () => {
      await addNews(newsTitle.trim(), newsBody.trim(), newsCat);
      setNewsTitle("");
      setNewsBody("");
      setNewsCat("General");
    }, "News posted!");
  };

  const handleBusinessSubmit = (e) => {
    e.preventDefault();
    if (!bizName.trim() || !bizCat.trim() || !bizDesc.trim()) return notify("error", "Please fill in all business fields.");
    runAction(async () => {
      await addBusiness({
        name: bizName.trim(),
        category: bizCat.trim(),
        emoji: bizEmoji,
        desc: bizDesc.trim(),
        mapLink: bizMap.trim(),
      });
      setBizName("");
      setBizCat("");
      setBizDesc("");
      setBizMap("");
    }, "Business added!");
  };

  const handleTempleSubmit = (e) => {
    e.preventDefault();
    if (!tpLabel.trim() || !tpSrc.trim()) return notify("error", "Please add a photo and caption.");
    runAction(async () => {
      await addTemplePhoto({ label: tpLabel.trim(), src: tpSrc.trim() });
      setTpLabel("");
      setTpSrc("");
    }, "Temple photo added!");
  };

  const handleSaveTempleInfo = (e) => {
    e.preventDefault();
    if (!templeForm.name.trim()) return notify("error", "Temple name cannot be empty.");
    runAction(() => saveTempleData({
      ...templeForm,
      name:     templeForm.name.trim(),
      p1:       templeForm.p1.trim(),
      p2:       templeForm.p2.trim(),
      p3:       templeForm.p3.trim(),
      timings:  templeForm.timings.trim(),
      location: templeForm.location.trim(),
      festival: templeForm.festival.trim(),
      mapLink:  templeForm.mapLink.trim(),
    }), "Temple info & photos updated!");
  };

  const handleSavePhotoCaption = (id) => {
    if (!editingPhotoLabel.trim()) return;
    runAction(async () => {
      await updateTemplePhoto(id, { label: editingPhotoLabel.trim() });
      setEditingPhotoId(null);
      setEditingPhotoLabel("");
    }, "Photo caption updated!");
  };

  const handleSaveLinks = (e) => {
    e.preventDefault();
    runAction(() => saveLinksData({
      instagram: linksForm.instagram.trim(),
      mapLink:   linksForm.mapLink.trim(),
      address:   linksForm.address.trim(),
      pin:       linksForm.pin.trim(),
    }), "Site info & links updated!");
  };

  const handleMediaSubmit = (e) => {
    e.preventDefault();
    if (!mediaTitle.trim() || !mediaSrc.trim()) return notify("error", "Please add a title and photo.");
    if (mediaTarget === "spots" && !mediaDesc.trim()) return notify("error", "Please add a spot description.");
    runAction(async () => {
      if (mediaTarget === "spots") {
        await addSpot({ label: mediaTitle.trim(), desc: mediaDesc.trim(), src: mediaSrc.trim(), mapLink: mediaMap.trim() });
      } else {
        await addGallery({ label: mediaTitle.trim(), src: mediaSrc.trim() });
      }
      setMediaTitle("");
      setMediaDesc("");
      setMediaSrc("");
      setMediaMap("");
    }, mediaTarget === "spots" ? "Spot added!" : "Gallery photo added!");
  };

  return (
    <div className="min-h-screen text-slate-900">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-28 pb-20">
        {/* Portal Header */}
        <div className="glass-panel rounded-3xl p-6 sm:p-8 mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="font-body text-sky-600 text-xs uppercase tracking-[0.25em] mb-1">Admin Access Portal</p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">Madanur Control Center</h1>
            <p className="font-body text-slate-500 text-xs mt-1">Signed in as {user?.email}</p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-body">
            <span className="glass-pill px-3 py-1.5 rounded-full text-sky-700 font-semibold">{news.length} News</span>
            <span className="glass-pill px-3 py-1.5 rounded-full text-sky-700 font-semibold">{businesses.length} Businesses</span>
            <span className="glass-pill px-3 py-1.5 rounded-full text-sky-700 font-semibold">{templePhotos.length} Temple</span>
            <span className="glass-pill px-3 py-1.5 rounded-full text-sky-700 font-semibold">{spots.length + gallery.length} Media</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-8">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); setStatus({ type: "", text: "" }); }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-full font-body text-sm font-semibold whitespace-nowrap glass-touch ${
                activeTab === tab.id
                  ? "bg-sky-600 text-white shadow-md"
                  : "glass-pill text-slate-700 hover:text-sky-600"
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Status banner */}
        {status.text && (
          <div
            className={`mb-6 px-4 py-3 rounded-xl text-sm font-body border ${
              status.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                : "bg-red-50 border-red-200 text-red-700"
            }`}
          >
            {status.type === "success" ? "✅ " : "⚠️ "}
            {status.text}
          </div>
        )}

        {/* ─── TAB: NEWS ─── */}
        {activeTab === "news" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <form onSubmit={handleNewsSubmit} className="glass-panel rounded-2xl p-6 sm:p-8 space-y-5 h-fit">
              <h2 className="font-display text-2xl font-bold text-slate-900">📝 Post News</h2>
              <div>
                <label className="block font-body text-slate-600 text-xs uppercase tracking-widest mb-2">Category</label>
                <select
                  value={newsCat}
                  onChange={(e) => setNewsCat(e.target.value)}
                  className="w-full glass-input rounded-xl px-4 py-3 font-body text-sm"
                >
                  {NEWS_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block font-body text-slate-600 text-xs uppercase tracking-widest mb-2">Headline</label>
                <input
                  type="text"
                  value={newsTitle}
                  onChange={(e) => setNewsTitle(e.target.value)}
                  placeholder="Enter news headline..."
                  maxLength={120}
                  className="w-full glass-input rounded-xl px-4 py-3 font-body text-sm"
                />
              </div>
              <div>
                <label className="block font-body text-slate-600 text-xs uppercase tracking-widest mb-2">Content</label>
                <textarea
                  value={newsBody}
                  onChange={(e) => setNewsBody(e.target.value)}
                  placeholder="Write news details..."
                  rows={4}
                  maxLength={800}
                  className="w-full glass-input rounded-xl px-4 py-3 font-body text-sm resize-none"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-sky-600 hover:bg-sky-500 text-white font-body font-semibold py-3 rounded-xl glass-touch disabled:opacity-60 text-sm"
              >
                {submitting ? "Posting..." : "Publish News"}
              </button>
            </form>

            <div className="space-y-4">
              <h2 className="font-display text-2xl font-bold text-slate-900">Published News ({news.length})</h2>
              {newsLoading ? (
                <p className="font-body text-slate-500 text-sm">Loading...</p>
              ) : news.length === 0 ? (
                <div className="glass-panel rounded-2xl p-10 text-center text-slate-500 font-body text-sm">No news published yet.</div>
              ) : (
                <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1">
                  {news.map((item) => <NewsCard key={item.id} item={item} onDelete={deleteNews} />)}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ─── TAB: BUSINESSES ─── */}
        {activeTab === "businesses" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <form onSubmit={handleBusinessSubmit} className="glass-panel rounded-2xl p-6 sm:p-8 space-y-5 h-fit">
              <h2 className="font-display text-2xl font-bold text-slate-900">🏪 Add Local Business</h2>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-body text-slate-600 text-xs uppercase tracking-widest mb-2">Icon</label>
                  <select
                    value={bizEmoji}
                    onChange={(e) => setBizEmoji(e.target.value)}
                    className="w-full glass-input rounded-xl px-3 py-3 text-lg"
                  >
                    {BUSINESS_EMOJIS.map((em) => <option key={em} value={em}>{em}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block font-body text-slate-600 text-xs uppercase tracking-widest mb-2">Category</label>
                  <input
                    type="text"
                    value={bizCat}
                    onChange={(e) => setBizCat(e.target.value)}
                    placeholder="e.g. Retail, Agriculture, Food"
                    className="w-full glass-input rounded-xl px-4 py-3 font-body text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block font-body text-slate-600 text-xs uppercase tracking-widest mb-2">Business Name</label>
                <input
                  type="text"
                  value={bizName}
                  onChange={(e) => setBizName(e.target.value)}
                  placeholder="Enter shop or business name..."
                  className="w-full glass-input rounded-xl px-4 py-3 font-body text-sm"
                />
              </div>
              <div>
                <label className="block font-body text-slate-600 text-xs uppercase tracking-widest mb-2">Description</label>
                <textarea
                  value={bizDesc}
                  onChange={(e) => setBizDesc(e.target.value)}
                  placeholder="Services, timings, or contact info..."
                  rows={3}
                  className="w-full glass-input rounded-xl px-4 py-3 font-body text-sm resize-none"
                />
              </div>
              <div>
                <label className="block font-body text-slate-600 text-xs uppercase tracking-widest mb-2">Google Maps Location Link (Optional)</label>
                <input
                  type="url"
                  value={bizMap}
                  onChange={(e) => setBizMap(e.target.value)}
                  placeholder="https://maps.google.com/..."
                  className="w-full glass-input rounded-xl px-4 py-3 font-body text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-sky-600 hover:bg-sky-500 text-white font-body font-semibold py-3 rounded-xl glass-touch disabled:opacity-60 text-sm"
              >
                {submitting ? "Saving..." : "Add Business"}
              </button>
            </form>

            <div className="space-y-4">
              <h2 className="font-display text-2xl font-bold text-slate-900">Added Businesses ({businesses.length})</h2>
              {bizLoading ? (
                <p className="font-body text-slate-500 text-sm">Loading...</p>
              ) : businesses.length === 0 ? (
                <div className="glass-panel rounded-2xl p-10 text-center text-slate-500 font-body text-sm">No custom businesses added yet.</div>
              ) : (
                <div className="space-y-3">
                  {businesses.map((b) => (
                    <div key={b.id} className="glass-card rounded-2xl p-5 flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-2xl">{b.emoji}</span>
                          <h3 className="font-display font-bold text-slate-900">{b.name}</h3>
                          <span className="glass-pill text-sky-700 text-xs px-2.5 py-0.5 rounded-full">{b.category}</span>
                        </div>
                        <p className="font-body text-slate-600 text-sm">{b.desc}</p>
                      </div>
                      <button
                        onClick={() => deleteBusiness(b.id)}
                        className="text-red-500 hover:text-red-600 text-xs font-semibold px-2.5 py-1 rounded-lg hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ─── TAB: TEMPLE DATA & PHOTOS ─── */}
        {activeTab === "temple" && (
          <div className="space-y-10">
            {/* Edit Temple Info & Main Photos */}
            <form onSubmit={handleSaveTempleInfo} className="glass-panel rounded-2xl p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-2xl font-bold text-slate-900">🛕 Edit Temple Info & Main Photos</h2>
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-sky-600 hover:bg-sky-500 text-white font-body font-semibold px-6 py-2.5 rounded-full glass-touch disabled:opacity-60 text-xs"
                >
                  {submitting ? "Saving..." : "Save Temple Changes"}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block font-body text-slate-600 text-xs uppercase tracking-widest mb-2">Temple Name</label>
                  <input
                    type="text"
                    value={templeForm.name}
                    onChange={(e) => setTempleForm({ ...templeForm, name: e.target.value })}
                    className="w-full glass-input rounded-xl px-4 py-2.5 font-body text-sm"
                  />
                </div>
                <div>
                  <label className="block font-body text-slate-600 text-xs uppercase tracking-widest mb-2">Darshan Timings</label>
                  <input
                    type="text"
                    value={templeForm.timings}
                    onChange={(e) => setTempleForm({ ...templeForm, timings: e.target.value })}
                    className="w-full glass-input rounded-xl px-4 py-2.5 font-body text-sm"
                  />
                </div>
                <div>
                  <label className="block font-body text-slate-600 text-xs uppercase tracking-widest mb-2">Location</label>
                  <input
                    type="text"
                    value={templeForm.location}
                    onChange={(e) => setTempleForm({ ...templeForm, location: e.target.value })}
                    className="w-full glass-input rounded-xl px-4 py-2.5 font-body text-sm"
                  />
                </div>
                <div>
                  <label className="block font-body text-slate-600 text-xs uppercase tracking-widest mb-2">Main Festival</label>
                  <input
                    type="text"
                    value={templeForm.festival}
                    onChange={(e) => setTempleForm({ ...templeForm, festival: e.target.value })}
                    className="w-full glass-input rounded-xl px-4 py-2.5 font-body text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block font-body text-slate-600 text-xs uppercase tracking-widest mb-2">Temple Google Maps Link (Optional)</label>
                  <input
                    type="url"
                    value={templeForm.mapLink}
                    onChange={(e) => setTempleForm({ ...templeForm, mapLink: e.target.value })}
                    placeholder="https://maps.google.com/..."
                    className="w-full glass-input rounded-xl px-4 py-2.5 font-body text-sm"
                  />
                </div>
                <div className="md:col-span-2 space-y-3">
                  <label className="block font-body text-slate-600 text-xs uppercase tracking-widest">Description Paragraphs</label>
                  <textarea
                    value={templeForm.p1}
                    onChange={(e) => setTempleForm({ ...templeForm, p1: e.target.value })}
                    rows={2}
                    className="w-full glass-input rounded-xl px-4 py-2.5 font-body text-sm resize-none"
                  />
                  <textarea
                    value={templeForm.p2}
                    onChange={(e) => setTempleForm({ ...templeForm, p2: e.target.value })}
                    rows={2}
                    className="w-full glass-input rounded-xl px-4 py-2.5 font-body text-sm resize-none"
                  />
                  <textarea
                    value={templeForm.p3}
                    onChange={(e) => setTempleForm({ ...templeForm, p3: e.target.value })}
                    rows={2}
                    className="w-full glass-input rounded-xl px-4 py-2.5 font-body text-sm resize-none"
                  />
                </div>
                <div>
                  <label className="block font-body text-slate-600 text-xs uppercase tracking-widest mb-2">Temple Hero Banner Photo</label>
                  <ImagePicker
                    value={templeForm.heroImage}
                    onChange={(val) => setTempleForm({ ...templeForm, heroImage: val })}
                    onError={(msg) => notify("error", msg)}
                  />
                </div>
                <div>
                  <label className="block font-body text-slate-600 text-xs uppercase tracking-widest mb-2">Main Temple Photo</label>
                  <ImagePicker
                    value={templeForm.mainImage}
                    onChange={(val) => setTempleForm({ ...templeForm, mainImage: val })}
                    onError={(msg) => notify("error", msg)}
                  />
                </div>
              </div>
            </form>

            {/* Temple Gallery Photos */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <form onSubmit={handleTempleSubmit} className="glass-panel rounded-2xl p-6 sm:p-8 space-y-5 h-fit">
                <h2 className="font-display text-2xl font-bold text-slate-900">🖼️ Add Temple Gallery Photo</h2>
                <div>
                  <label className="block font-body text-slate-600 text-xs uppercase tracking-widest mb-2">Photo Caption</label>
                  <input
                    type="text"
                    value={tpLabel}
                    onChange={(e) => setTpLabel(e.target.value)}
                    placeholder="e.g. Morning Abhishekam, Gopuram View"
                    className="w-full glass-input rounded-xl px-4 py-3 font-body text-sm"
                  />
                </div>
                <div>
                  <label className="block font-body text-slate-600 text-xs uppercase tracking-widest mb-2">Photo</label>
                  <ImagePicker value={tpSrc} onChange={setTpSrc} onError={(msg) => notify("error", msg)} />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-sky-600 hover:bg-sky-500 text-white font-body font-semibold py-3 rounded-xl glass-touch disabled:opacity-60 text-sm"
                >
                  {submitting ? "Uploading..." : "Add to Temple Gallery"}
                </button>
              </form>

              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900 mb-4">Uploaded Temple Photos ({templePhotos.length})</h2>
                {tpLoading ? (
                  <p className="font-body text-slate-500 text-sm">Loading...</p>
                ) : templePhotos.length === 0 ? (
                  <div className="glass-panel rounded-2xl p-10 text-center text-slate-500 font-body text-sm">No custom temple photos uploaded yet.</div>
                ) : (
                  <div className="grid grid-cols-2 gap-4">
                    {templePhotos.map((p) => (
                      <div key={p.id} className="glass-card rounded-2xl overflow-hidden">
                        <img src={p.src} alt={p.label} className="w-full h-36 object-cover" />
                        <div className="p-3 space-y-2">
                          {editingPhotoId === p.id ? (
                            <div className="flex gap-1.5">
                              <input
                                type="text"
                                value={editingPhotoLabel}
                                onChange={(e) => setEditingPhotoLabel(e.target.value)}
                                className="w-full glass-input rounded-lg px-2 py-1 text-xs"
                              />
                              <button
                                type="button"
                                onClick={() => handleSavePhotoCaption(p.id)}
                                className="text-sky-600 text-xs font-semibold px-2"
                              >
                                Save
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-body text-xs font-semibold text-slate-800 truncate">{p.label}</p>
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => { setEditingPhotoId(p.id); setEditingPhotoLabel(p.label); }}
                                  className="text-sky-600 hover:text-sky-700 text-xs font-semibold"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteTemplePhoto(p.id)}
                                  className="text-red-500 hover:text-red-600 text-xs font-semibold"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ─── TAB: SPOTS & GALLERY ─── */}
        {activeTab === "spots" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <form onSubmit={handleMediaSubmit} className="glass-panel rounded-2xl p-6 sm:p-8 space-y-5 h-fit">
              <h2 className="font-display text-2xl font-bold text-slate-900">📍 Add Spot or Gallery Photo</h2>
              <div>
                <label className="block font-body text-slate-600 text-xs uppercase tracking-widest mb-2">Destination</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setMediaTarget("spots")}
                    className={`py-2.5 rounded-xl font-body text-xs font-semibold ${
                      mediaTarget === "spots" ? "bg-sky-600 text-white" : "glass-pill text-slate-700"
                    }`}
                  >
                    Beautiful Spots
                  </button>
                  <button
                    type="button"
                    onClick={() => setMediaTarget("gallery")}
                    className={`py-2.5 rounded-xl font-body text-xs font-semibold ${
                      mediaTarget === "gallery" ? "bg-sky-600 text-white" : "glass-pill text-slate-700"
                    }`}
                  >
                    Home Gallery
                  </button>
                </div>
              </div>
              <div>
                <label className="block font-body text-slate-600 text-xs uppercase tracking-widest mb-2">Title / Caption</label>
                <input
                  type="text"
                  value={mediaTitle}
                  onChange={(e) => setMediaTitle(e.target.value)}
                  placeholder="Enter title or caption..."
                  className="w-full glass-input rounded-xl px-4 py-3 font-body text-sm"
                />
              </div>
              {mediaTarget === "spots" && (
                <>
                  <div>
                    <label className="block font-body text-slate-600 text-xs uppercase tracking-widest mb-2">Description</label>
                    <textarea
                      value={mediaDesc}
                      onChange={(e) => setMediaDesc(e.target.value)}
                      placeholder="Describe this spot..."
                      rows={3}
                      className="w-full glass-input rounded-xl px-4 py-3 font-body text-sm resize-none"
                    />
                  </div>
                  <div>
                    <label className="block font-body text-slate-600 text-xs uppercase tracking-widest mb-2">Google Maps Location Link (Optional)</label>
                    <input
                      type="url"
                      value={mediaMap}
                      onChange={(e) => setMediaMap(e.target.value)}
                      placeholder="https://maps.google.com/..."
                      className="w-full glass-input rounded-xl px-4 py-3 font-body text-sm"
                    />
                  </div>
                </>
              )}
              <div>
                <label className="block font-body text-slate-600 text-xs uppercase tracking-widest mb-2">Photo</label>
                <ImagePicker value={mediaSrc} onChange={setMediaSrc} onError={(msg) => notify("error", msg)} />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-sky-600 hover:bg-sky-500 text-white font-body font-semibold py-3 rounded-xl glass-touch disabled:opacity-60 text-sm"
              >
                {submitting ? "Saving..." : `Add to ${mediaTarget === "spots" ? "Spots" : "Home Gallery"}`}
              </button>
            </form>

            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900 mb-3">Added Spots ({spots.length})</h2>
                {spotsLoading ? (
                  <p className="font-body text-slate-500 text-sm">Loading...</p>
                ) : spots.length === 0 ? (
                  <div className="glass-panel rounded-2xl p-6 text-center text-slate-500 font-body text-sm">No custom spots yet.</div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    {spots.map((s) => (
                      <div key={s.id} className="glass-card rounded-2xl overflow-hidden">
                        <img src={s.src} alt={s.label} className="w-full h-28 object-cover" />
                        <div className="p-3 flex items-center justify-between gap-2">
                          <p className="font-body text-xs font-semibold text-slate-800 truncate">{s.label}</p>
                          <button onClick={() => deleteSpot(s.id)} className="text-red-500 text-xs font-semibold">Delete</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h2 className="font-display text-xl font-bold text-slate-900 mb-3">Added Home Gallery ({gallery.length})</h2>
                {galLoading ? (
                  <p className="font-body text-slate-500 text-sm">Loading...</p>
                ) : gallery.length === 0 ? (
                  <div className="glass-panel rounded-2xl p-6 text-center text-slate-500 font-body text-sm">No custom gallery photos yet.</div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    {gallery.map((g) => (
                      <div key={g.id} className="glass-card rounded-2xl overflow-hidden">
                        <img src={g.src} alt={g.label} className="w-full h-28 object-cover" />
                        <div className="p-3 flex items-center justify-between gap-2">
                          <p className="font-body text-xs font-semibold text-slate-800 truncate">{g.label}</p>
                          <button onClick={() => deleteGallery(g.id)} className="text-red-500 text-xs font-semibold">Delete</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ─── TAB: INFO & LINKS ─── */}
        {activeTab === "links" && (
          <form onSubmit={handleSaveLinks} className="glass-panel rounded-2xl p-6 sm:p-8 max-w-2xl space-y-5">
            <h2 className="font-display text-2xl font-bold text-slate-900">🔗 Village Info & Social Links</h2>
            <div>
              <label className="block font-body text-slate-600 text-xs uppercase tracking-widest mb-2">Instagram URL</label>
              <input
                type="url"
                value={linksForm.instagram}
                onChange={(e) => setLinksForm({ ...linksForm, instagram: e.target.value })}
                placeholder="https://www.instagram.com/..."
                className="w-full glass-input rounded-xl px-4 py-3 font-body text-sm"
              />
            </div>
            <div>
              <label className="block font-body text-slate-600 text-xs uppercase tracking-widest mb-2">Village Google Maps Link (Optional)</label>
              <input
                type="url"
                value={linksForm.mapLink}
                onChange={(e) => setLinksForm({ ...linksForm, mapLink: e.target.value })}
                placeholder="https://maps.google.com/..."
                className="w-full glass-input rounded-xl px-4 py-3 font-body text-sm"
              />
            </div>
            <div>
              <label className="block font-body text-slate-600 text-xs uppercase tracking-widest mb-2">Footer Address</label>
              <input
                type="text"
                value={linksForm.address}
                onChange={(e) => setLinksForm({ ...linksForm, address: e.target.value })}
                className="w-full glass-input rounded-xl px-4 py-3 font-body text-sm"
              />
            </div>
            <div>
              <label className="block font-body text-slate-600 text-xs uppercase tracking-widest mb-2">Footer PIN / District Line</label>
              <input
                type="text"
                value={linksForm.pin}
                onChange={(e) => setLinksForm({ ...linksForm, pin: e.target.value })}
                className="w-full glass-input rounded-xl px-4 py-3 font-body text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="bg-sky-600 hover:bg-sky-500 text-white font-body font-semibold px-7 py-3 rounded-xl glass-touch disabled:opacity-60 text-sm"
            >
              {submitting ? "Saving..." : "Save Info & Links"}
            </button>
          </form>
        )}

        {/* ─── TAB: FEEDBACK ─── */}
        {activeTab === "feedback" && (
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 mb-6">
              💬 Community Feedback ({feedbacks.length})
            </h2>
            {fbLoading ? (
              <p className="font-body text-slate-500 text-sm">Loading...</p>
            ) : feedbacks.length === 0 ? (
              <div className="glass-panel rounded-2xl p-10 text-center text-slate-500 font-body text-sm">No feedback submitted yet.</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {feedbacks.map((fb) => (
                  <div key={fb.id} className="glass-card rounded-2xl p-5 flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-body font-semibold text-slate-900 text-sm">{fb.name}</p>
                        {fb.rating > 0 && (
                          <p className="text-amber-500 text-sm leading-none mt-0.5">
                            {"★".repeat(fb.rating)}{"☆".repeat(5 - fb.rating)}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => deleteFeedback(fb.id)}
                        className="text-red-500 hover:text-red-600 text-xs font-semibold"
                      >
                        Delete
                      </button>
                    </div>
                    <p className="font-body text-slate-600 text-sm leading-relaxed">{fb.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
