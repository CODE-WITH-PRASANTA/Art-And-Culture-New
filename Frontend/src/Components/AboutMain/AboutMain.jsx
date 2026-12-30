import React, { useEffect, useRef, useState } from "react";
import "./AboutMain.css";
const API_BASE_URL = (import.meta.env.VITE_API_URL || import.meta.env.VITE_BACKEND_URL || "").replace(/\/+$/, "");
const R2_PUBLIC_URL = (import.meta.env.VITE_R2_PUBLIC_URL || "").replace(/\/+$/, "");
const formatImageUrl = (img) => {
  if (!img) return "";
  if (typeof img === "object") img = img.url || img.preview || img.dataUrl || "";
  if (!img || typeof img !== "string") return "";
  const cleanPath = img.replace(/\\/g, "/").trim();
  const baseOrigin = R2_PUBLIC_URL || API_BASE_URL;
  const localhostUploadsMatch = cleanPath.match(/^https?:\/\/localhost:\d+(\/uploads\/.+)$/i);
  if (localhostUploadsMatch && localhostUploadsMatch[1]) return `${baseOrigin}${localhostUploadsMatch[1]}`;
  if (cleanPath.startsWith("http://") || cleanPath.startsWith("https://") || cleanPath.startsWith("data:") || cleanPath.startsWith("blob:")) return cleanPath;
  return `${baseOrigin}${cleanPath.startsWith("/") ? "" : "/"}${cleanPath}`;
};

import imageOne from "../../assets/WhatsApp Image 2026-11-18 at 3.51.21 PM.jpeg";
import imageTwo from "../../assets/WhatsApp Image 2026-11-18 at 3.51.24 PM.jpeg";

const values = ["Integrity", "Diversity", "Accessibility", "Support"];

const stats = [
  { id: 1, end: 65, decimals: 0, suffix: "K", label: "Customers" },
  { id: 2, end: 1.5, decimals: 1, suffix: "K", label: "Collections" },
  { id: 3, end: 800, decimals: 0, suffix: "", label: "Auctions" },
  { id: 4, end: 1, decimals: 0, suffix: "K", label: "Bidders" },
];

const AboutMainCounter = ({ end, decimals, suffix, start }) => {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!start) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduceMotion) {
      setValue(end);
      return;
    }

    const duration = 1800;
    let frame;
    let startTime = null;

    const tick = (now) => {
      if (startTime === null) startTime = now;

      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);

      setValue(end * eased);

      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);

    return () => {
      if (frame) cancelAnimationFrame(frame);
    };
  }, [start, end]);

  return (
    <span>
      {value.toFixed(decimals)}
      {suffix}
    </span>
  );
};

const AboutMain = ({ data }) => {
  const activeEyebrow = data?.eyebrow || "OUR STORY & OUR PASSION";
  const activeTitle = data?.title || "{activeTitle}";
  const activeDescription = data?.description || "";
  const activeValues = Array.isArray(data?.values) && data.values.length > 0 ? data.values : values;
  const activeStats = Array.isArray(data?.stats) && data.stats.length > 0
    ? data.stats.map((s, idx) => ({ ...s, id: idx + 1 }))
    : stats;
  const activeImg1 = data?.imageOne ? formatImageUrl(data.imageOne) : imageOne;
  const activeImg2 = data?.imageTwo ? formatImageUrl(data.imageTwo) : imageTwo;
  const sectionRef = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;

    if (!node) return;

    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`AboutMain ${inView ? "AboutMain-visible" : ""}`}
      aria-labelledby="AboutMain-heading"
    >
      <div className="AboutMain-container">
        <div className="AboutMain-content">
          <span className="AboutMain-eyebrow">
            {activeEyebrow}
          </span>

          <h2 id="AboutMain-heading" className="AboutMain-title">
            Discover Our Essence
          </h2>

          <span className="AboutMain-titleLine" aria-hidden="true" />

          <p className="AboutMain-text">{activeDescription || "Inspiring creativity and preserving cultural heritage."}</p>

          <ul className="AboutMain-values">
            {activeValues.map((item, index) => (
              <li
                key={item}
                className="AboutMain-valueItem"
                style={{ "--delay": `${0.55 + index * 0.1}s` }}
              >
                <svg
                  className="AboutMain-check"
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>

                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="AboutMain-stats">
            {activeStats.map((stat, index) => (
              <div
                key={stat.id}
                className="AboutMain-statItem"
                style={{ "--delay": `${0.8 + index * 0.12}s` }}
              >
                <h3 className="AboutMain-statNumber">
                  <AboutMainCounter
                    end={stat.end}
                    decimals={stat.decimals}
                    suffix={stat.suffix}
                    start={inView}
                  />
                </h3>

                <p className="AboutMain-statLabel">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="AboutMain-gallery">
          <figure className="AboutMain-figure AboutMain-figureOne">
            <div className="AboutMain-imageWrap">
              <img
                className="AboutMain-image"
                src={activeImg1}
                alt="Artwork and colorful floral details"
                loading="lazy"
                decoding="async"
              />
            </div>
          </figure>

          <figure className="AboutMain-figure AboutMain-figureTwo">
            <div className="AboutMain-imageWrap">
              <img
                className="AboutMain-image"
                src={activeImg2}
                alt="Creative portrait surrounded by colorful nature"
                loading="lazy"
                decoding="async"
              />
            </div>
          </figure>

          <span className="AboutMain-glow" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
};

export default AboutMain;