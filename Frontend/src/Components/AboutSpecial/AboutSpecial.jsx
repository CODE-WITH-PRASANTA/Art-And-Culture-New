import React, { useEffect, useRef, useState } from "react";
import aboutImage from "../../assets/about-us-5.webp";
import "./AboutSpecial.css";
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

/* Small inline icons (no extra packages needed) */
const iconProps = {
  viewBox: "0 0 24 24",
  width: 22,
  height: 22,
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": "true",
};

const HeritageIcon = () => (
  <svg {...iconProps}>
    <circle cx="12" cy="12" r="9" />
    <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
  </svg>
);

const SymmetryIcon = () => (
  <svg {...iconProps}>
    <polygon points="12 2 22 12 12 22 2 12 12 2" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const CraftIcon = () => (
  <svg {...iconProps}>
    <polygon points="12 2 2 7 12 12 22 7 12 2" />
    <polyline points="2 17 12 22 22 17" />
    <polyline points="2 12 12 17 22 12" />
  </svg>
);

const GiftDecorIcon = () => (
  <svg {...iconProps}>
    <polyline points="20 12 20 22 4 22 4 12" />
    <rect x="2" y="7" width="20" height="5" />
    <line x1="12" y1="22" x2="12" y2="7" />
    <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
    <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
  </svg>
);

const SparkIcon = () => (
  <svg {...iconProps}>
    <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
    <path d="M20 3v4" />
    <path d="M22 5h-4" />
    <path d="M4 17v2" />
    <path d="M5 18H3" />
  </svg>
);

const features = [
  {
    id: 1,
    Icon: HeritageIcon,
    title: "Indian Craft Traditions",
    text: "Creates an opportunity to discover Indian craft traditions.",
  },
  {
    id: 2,
    Icon: SymmetryIcon,
    title: "Patterns & Symmetry",
    text: "Encourages creativity through patterns, symmetry, textures, and decoration.",
  },
  {
    id: 3,
    Icon: CraftIcon,
    title: "Approachable Format",
    text: "Introduces creators to traditional art-inspired designs in an approachable format.",
  },
  {
    id: 4,
    Icon: GiftDecorIcon,
    title: "Décor & Personalized Gifts",
    text: "Can be used to make wall décor, festive decorations, and personalized gifts.",
  },
  {
    id: 5,
    Icon: SparkIcon,
    title: "Modern Cultural Inspiration",
    text: "Brings cultural inspiration into modern homes and creative activities.",
  },
];

const iconPool = [HeritageIcon, SymmetryIcon, CraftIcon, GiftDecorIcon, SparkIcon];

const AboutSpecial = ({ data }) => {
  const activeTitle = data?.title || "MDF Lippon Art Kits";
  const activeIntro = data?.intro || "Our MDF Lippon Art Kits introduce creators to the beauty of Lippon-inspired art, known for its decorative patterns, raised textures, and traditional visual appeal.";
  const activeSubintro = data?.subintro || "Inspired by the distinctive craft traditions of Kutch and Gujarat, these kits can help children, beginners, and art enthusiasts explore geometric designs, mirror-inspired details, and decorative motifs on an MDF base.";
  const activeListHeading = data?.listHeading || "{activeListHeading}";
  const activeOutro = data?.outro || "Our intention is to make traditional art-inspired experiences more approachable while encouraging respect for the artists, communities, and cultural heritage behind these craft forms.";
  const activeFeatures = Array.isArray(data?.features) && data.features.length > 0
    ? data.features.map((f, idx) => ({ ...f, id: idx + 1, Icon: iconPool[idx % iconPool.length] }))
    : features;
  const activeImg = data?.image ? formatImageUrl(data.image) : aboutImage;
  const sectionRef = useRef(null);
  const [inView, setInView] = useState(false);

  /* Start every animation when the section enters the viewport */
  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;

    if (!("IntersectionObserver" in window)) {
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
      className={`AboutSpecial ${inView ? "AboutSpecial-visible" : ""}`}
      aria-labelledby="AboutSpecial-heading"
    >
      <span className="AboutSpecial-glow" aria-hidden="true" />

      <div className="AboutSpecial-container">
        {/* ---------------- Content ---------------- */}
        <div className="AboutSpecial-content">
          <h2 id="AboutSpecial-heading" className="AboutSpecial-title">
            {activeTitle}
          </h2>
          <span className="AboutSpecial-titleLine" aria-hidden="true" />

          <p className="AboutSpecial-intro">{activeIntro}</p>

          <p className="AboutSpecial-subintro">{activeSubintro}</p>

          <h3 className="AboutSpecial-listHeading">What makes it special:</h3>

          <ul className="AboutSpecial-list">
            {activeFeatures.map(({ id, Icon, title, text }, index) => (
              <li
                key={id}
                className="AboutSpecial-item"
                style={{ "--delay": `${0.4 + index * 0.1}s` }}
              >
                <span className="AboutSpecial-icon">
                  <Icon />
                </span>
                <div className="AboutSpecial-itemBody">
                  <h4 className="AboutSpecial-itemTitle">{title}</h4>
                  <p className="AboutSpecial-itemText">{text}</p>
                </div>
              </li>
            ))}
          </ul>

          <p className="AboutSpecial-outro">{activeOutro}</p>
        </div>

        {/* ---------------- Image ---------------- */}
        <div className="AboutSpecial-media">
          <span className="AboutSpecial-accent" aria-hidden="true" />
          <figure className="AboutSpecial-figure">
            <div className="AboutSpecial-imageWrap">
              <img
                className="AboutSpecial-image"
                src={activeImg}
                alt="Traditional Lippon-inspired raised texture and mirror work art on an MDF base"
                loading="lazy"
              />
              <span className="AboutSpecial-shade" aria-hidden="true" />
            </div>
          </figure>

          <div className="AboutSpecial-badge">
            <strong className="AboutSpecial-badgeNumber">Kutch &amp; Gujarat</strong>
            <span className="AboutSpecial-badgeText">
              Inspired by traditional Indian craft heritage
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSpecial;