import React, { useEffect, useState } from "react";
import { FiSave, FiCheckCircle, FiAlertCircle, FiLoader, FiInfo } from "react-icons/fi";
const API_BASE_URL = (import.meta.env.VITE_API_URL || import.meta.env.VITE_BACKEND_URL || "").replace(/\/+$/, "");
const ABOUT_PAGE_API_URL = `${API_BASE_URL}/api/about-page`;
import "./AboutManagement.css";

const defaultAboutData = {
  hero: {
    eyebrow: "OUR STORY & OUR PASSION",
    title: "Discover Our Essence",
    description: "",
    values: [],
    stats: [],
    imageOne: "",
    imageTwo: "",
  },
  philosophy: {
    eyebrow: "OUR PHILOSOPHY",
    title: "Our Artistic",
    titleAccent: "Endeavor",
    intro: "",
    listHeading: "",
    mediaLabel: "ARTISTRY & IMAGINATION",
    mediaFooter: "CREATIVITY IN EVERYDAY LIFE",
    image: "",
    settingsList: [],
  },
  story: {
    milestones: [],
  },
  special: {
    title: "MDF Lippon Art Kits",
    intro: "",
    subintro: "",
    listHeading: "What makes it special:",
    outro: "",
    image: "",
    features: [],
  },
};

const AboutManagement = () => {
  const [data, setData] = useState(defaultAboutData);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchAbout = async () => {
      try {
        setLoading(true);
        const res = await fetch(ABOUT_PAGE_API_URL);
        const json = await res.json();
        if (json.success && json.data) {
          setData({
            hero: { ...defaultAboutData.hero, ...(json.data.hero || {}) },
            philosophy: { ...defaultAboutData.philosophy, ...(json.data.philosophy || {}) },
            story: { ...defaultAboutData.story, ...(json.data.story || {}) },
            special: { ...defaultAboutData.special, ...(json.data.special || {}) },
          });
        }
      } catch (err) {
        console.error("Failed to fetch about page:", err);
        setError("Failed to load About Page settings.");
      } finally {
        setLoading(false);
      }
    };
    fetchAbout();
  }, []);

  const updateSection = (section, field, value) => {
    setData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      setSaving(true);
      const res = await fetch(ABOUT_PAGE_API_URL, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.message || "Failed to save About Page content.");
        return;
      }
      setSuccess("About Page content updated successfully.");
    } catch (err) {
      console.error("Error saving about page:", err);
      setError("Network error while saving About Page content.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="AboutMgmt">
      <div className="AboutMgmt-header">
        <h1>About Page Management</h1>
        <p>Manage hero, philosophy, and special craft kit content shown on the About Us page.</p>
      </div>

      {error && (
        <div className="AboutMgmt-alert AboutMgmt-alert--error">
          <FiAlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="AboutMgmt-alert AboutMgmt-alert--success">
          <FiCheckCircle size={18} />
          <span>{success}</span>
        </div>
      )}

      {loading ? (
        <div className="AboutMgmt-loading">
          <FiLoader className="AboutMgmt-spin" size={20} />
          <span>Loading About Page content...</span>
        </div>
      ) : (
        <form onSubmit={handleSave} className="AboutMgmt-form">
          <div className="AboutMgmt-card">
            <div className="AboutMgmt-cardHead">
              <FiInfo size={18} />
              <h3>Hero Section</h3>
            </div>
            <div className="AboutMgmt-row">
              <div className="AboutMgmt-field">
                <label>Eyebrow</label>
                <input
                  type="text"
                  value={data.hero.eyebrow}
                  onChange={(e) => updateSection("hero", "eyebrow", e.target.value)}
                />
              </div>
              <div className="AboutMgmt-field">
                <label>Title</label>
                <input
                  type="text"
                  value={data.hero.title}
                  onChange={(e) => updateSection("hero", "title", e.target.value)}
                />
              </div>
            </div>
            <div className="AboutMgmt-field">
              <label>Description</label>
              <textarea
                rows={3}
                value={data.hero.description}
                onChange={(e) => updateSection("hero", "description", e.target.value)}
              />
            </div>
          </div>

          <div className="AboutMgmt-card">
            <div className="AboutMgmt-cardHead">
              <FiInfo size={18} />
              <h3>Philosophy Section</h3>
            </div>
            <div className="AboutMgmt-row">
              <div className="AboutMgmt-field">
                <label>Eyebrow</label>
                <input
                  type="text"
                  value={data.philosophy.eyebrow}
                  onChange={(e) => updateSection("philosophy", "eyebrow", e.target.value)}
                />
              </div>
              <div className="AboutMgmt-field">
                <label>Title</label>
                <input
                  type="text"
                  value={data.philosophy.title}
                  onChange={(e) => updateSection("philosophy", "title", e.target.value)}
                />
              </div>
              <div className="AboutMgmt-field">
                <label>Title Accent</label>
                <input
                  type="text"
                  value={data.philosophy.titleAccent}
                  onChange={(e) => updateSection("philosophy", "titleAccent", e.target.value)}
                />
              </div>
            </div>
            <div className="AboutMgmt-field">
              <label>Intro</label>
              <textarea
                rows={3}
                value={data.philosophy.intro}
                onChange={(e) => updateSection("philosophy", "intro", e.target.value)}
              />
            </div>
          </div>

          <div className="AboutMgmt-card">
            <div className="AboutMgmt-cardHead">
              <FiInfo size={18} />
              <h3>Special Section</h3>
            </div>
            <div className="AboutMgmt-row">
              <div className="AboutMgmt-field">
                <label>Title</label>
                <input
                  type="text"
                  value={data.special.title}
                  onChange={(e) => updateSection("special", "title", e.target.value)}
                />
              </div>
              <div className="AboutMgmt-field">
                <label>List Heading</label>
                <input
                  type="text"
                  value={data.special.listHeading}
                  onChange={(e) => updateSection("special", "listHeading", e.target.value)}
                />
              </div>
            </div>
            <div className="AboutMgmt-field">
              <label>Intro</label>
              <textarea
                rows={2}
                value={data.special.intro}
                onChange={(e) => updateSection("special", "intro", e.target.value)}
              />
            </div>
            <div className="AboutMgmt-field">
              <label>Outro</label>
              <textarea
                rows={2}
                value={data.special.outro}
                onChange={(e) => updateSection("special", "outro", e.target.value)}
              />
            </div>
          </div>

          <div className="AboutMgmt-actions">
            <button type="submit" className="AboutMgmt-saveBtn" disabled={saving}>
              {saving ? <FiLoader className="AboutMgmt-spin" size={16} /> : <FiSave size={16} />}
              <span>{saving ? "Saving..." : "Save Changes"}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default AboutManagement;
