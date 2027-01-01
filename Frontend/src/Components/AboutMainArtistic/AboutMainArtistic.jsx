import React, { useEffect, useRef, useState } from "react";
import "./AboutMainArtistic.css";

const ABOUT_IMAGE_URL =
  "https://pub-676176536d1343bc95e0e86ff7efab61.r2.dev/assets/about-us-3.webp";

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

const settingsList = [
  {
    title: "At home",
    description:
      "Meaningful screen-free activities for children and families.",
  },
  {
    title: "At school",
    description:
      "Art and craft activities that complement learning and creative exploration.",
  },
  {
    title: "At birthdays and celebrations",
    description:
      "Memorable creative activities for children and guests.",
  },
  {
    title: "During holidays and summer camps",
    description:
      "Hands-on projects that encourage discovery and imagination.",
  },
  {
    title: "For gifting",
    description:
      "Personalizable DIY experiences that offer more than a ready-made gift.",
  },
  {
    title: "At workshops and community events",
    description:
      "Opportunities for people to create, learn, and connect.",
  },
];

const AboutMainArtistic = ({ data }) => {
  const activeEyebrow = data?.eyebrow || "OUR PHILOSOPHY";
  const activeTitle = data?.title || "Our Artistic";
  const activeAccent = data?.titleAccent || "Endeavor";
  const activeIntro = data?.intro || "At Art & Cultures, we want to make creativity a part of everyday life rather than an activity reserved for special occasions.";
  const activeListHeading = data?.listHeading || "{activeListHeading}";
  const activeSettings = Array.isArray(data?.settingsList) && data.settingsList.length > 0 ? data.settingsList : settingsList;
  const activeImg = data?.image ? formatImageUrl(data.image) : ABOUT_IMAGE_URL;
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
      { threshold: 0.12 }
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`AboutMainArtistic ${
        inView ? "AboutMainArtistic-visible" : ""
      }`}
      aria-labelledby="AboutMainArtistic-heading"
    >
      <div
        className="AboutMainArtistic-decoration"
        aria-hidden="true"
      >
        <span className="AboutMainArtistic-orb AboutMainArtistic-orbOne" />
        <span className="AboutMainArtistic-orb AboutMainArtistic-orbTwo" />
      </div>

      <div className="AboutMainArtistic-container">
        {/* Premium layered artwork */}
        <div className="AboutMainArtistic-media">
          <div className="AboutMainArtistic-mediaLabel">
            <span className="AboutMainArtistic-labelLine" />
            <span>ARTISTRY &amp; IMAGINATION</span>
          </div>

          <div className="AboutMainArtistic-imageStage">
            <span
              className="AboutMainArtistic-frame"
              aria-hidden="true"
            />

            <span
              className="AboutMainArtistic-glow"
              aria-hidden="true"
            />

            <figure className="AboutMainArtistic-figure">
              <div className="AboutMainArtistic-imageWrap">
                <img
                  className="AboutMainArtistic-image"
                  src={activeImg}
                  alt="Creative DIY art kits and expressive paintings celebrating everyday artistry"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </figure>

            <span
              className="AboutMainArtistic-imageCorner"
              aria-hidden="true"
            />
          </div>

          <div className="AboutMainArtistic-mediaFooter">
            <span>01</span>
            <span className="AboutMainArtistic-footerDivider" />
            <span>CREATIVITY IN EVERYDAY LIFE</span>
          </div>
        </div>

        {/* Everyday creativity content */}
        <div className="AboutMainArtistic-content">
          <div className="AboutMainArtistic-eyebrow">
            <span className="AboutMainArtistic-eyebrowLine" />
            <span>{activeEyebrow}</span>
          </div>

          <h2
            id="AboutMainArtistic-heading"
            className="AboutMainArtistic-title"
          >
            {activeTitle}
            <span className="AboutMainArtistic-titleAccent">
              {" "}{activeAccent}
            </span>
          </h2>

          <span
            className="AboutMainArtistic-titleLine"
            aria-hidden="true"
          />

          <p className="AboutMainArtistic-intro">{activeIntro}</p>

          <h3 className="AboutMainArtistic-listHeading">
            Our kits can be enjoyed in a variety of settings:
          </h3>

          <ul className="AboutMainArtistic-list">
            {activeSettings.map((item, index) => (
              <li
                key={item.title}
                className="AboutMainArtistic-listItem"
                style={{ "--delay": `${0.4 + index * 0.08}s` }}
              >
                <span
                  className="AboutMainArtistic-arrow"
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 24 24" fill="none">
                    <path
                      d="M3 12h17M14 6l6 6-6 6"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>

                <div className="AboutMainArtistic-listBody">
                  <span className="AboutMainArtistic-listText">
                    {item.title}
                  </span>
                  <p className="AboutMainArtistic-listDesc">
                    {item.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <p className="AboutMainArtistic-outro">
            We aim to develop workshops, guided activities, seasonal
            collections, and customized kits to bring people together
            through art.
          </p>

          <div className="AboutMainArtistic-signature">
            <span className="AboutMainArtistic-signatureLine" />
            <span>INSPIRED BY CREATIVITY. UNITED THROUGH ART.</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutMainArtistic;