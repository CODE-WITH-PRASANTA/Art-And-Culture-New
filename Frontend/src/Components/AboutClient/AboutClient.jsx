import React, { useEffect, useRef, useState } from "react";
const API_BASE_URL = (import.meta.env.VITE_API_URL || import.meta.env.VITE_BACKEND_URL || "").replace(/\/+$/, "");
const R2_PUBLIC_URL = (import.meta.env.VITE_R2_PUBLIC_URL || "").replace(/\/+$/, "");
const FEEDBACK_API_URL = `${API_BASE_URL}/api/feedback`;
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
import "./AboutClient.css";

const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => (p[0] ? p[0].toUpperCase() : ""))
    .join("") || "AC";

const AboutClient = () => {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const cardRef = useRef(null);

  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inView, setInView] = useState(false);
  const [visibleCount, setVisibleCount] = useState(3);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const fetchFeedback = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${FEEDBACK_API_URL}?status=Approved&_t=${Date.now()}`);
        const json = await res.json();
        if (isMounted && json.success && Array.isArray(json.data)) {
          const mapped = json.data
            .filter((item) => item.status === "Approved")
            .map((item) => ({
              id: item._id || item.id,
              title: item.title || "Client Review",
              text: item.comment || "",
              name: item.name || "Verified Collector",
              role: item.role || "Verified Art Collector",
              date: item.date || (item.createdAt ? item.createdAt.slice(0, 10) : ""),
              image: item.avatar ? formatImageUrl(item.avatar) : "",
              initials: getInitials(item.name || "Art Collector"),
              rating: Math.max(1, Math.min(5, Number(item.rating) || 5)),
            }));
          setTestimonials(mapped);
        }
      } catch (err) {
        console.error("Failed to fetch approved feedback:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchFeedback();
    return () => {
      isMounted = false;
    };
  }, []);

  const maxIndex = Math.max(0, testimonials.length - visibleCount);

  // Reveal the section when it enters the viewport.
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
  }, [testimonials.length]);

  // Responsive card count.
  useEffect(() => {
    const updateLayout = () => {
      const width = window.innerWidth;
      setVisibleCount(width <= 640 ? 1 : width <= 1024 ? 2 : 3);
    };

    updateLayout();
    window.addEventListener("resize", updateLayout);

    return () => window.removeEventListener("resize", updateLayout);
  }, []);

  // Keep the active position valid after a responsive layout change.
  useEffect(() => {
    setCurrentIndex((index) =>
      Math.min(index, Math.max(0, testimonials.length - visibleCount))
    );
  }, [visibleCount, testimonials.length]);

  // Advance automatically every 3 seconds.
  useEffect(() => {
    if (!inView || paused || maxIndex === 0) return;

    const timer = window.setInterval(() => {
      setCurrentIndex((index) => (index >= maxIndex ? 0 : index + 1));
    }, 3000);

    return () => window.clearInterval(timer);
  }, [inView, paused, maxIndex]);

  // Measure the actual card width and gap for accurate sliding.
  useEffect(() => {
    const track = trackRef.current;
    const card = cardRef.current;

    if (!track || !card) return;

    const updateTrackPosition = () => {
      const cardWidth = card.getBoundingClientRect().width;
      const styles = window.getComputedStyle(track);
      const gap = parseFloat(styles.columnGap || styles.gap) || 0;

      track.style.transform = `translate3d(-${
        currentIndex * (cardWidth + gap)
      }px, 0, 0)`;
    };

    updateTrackPosition();
    window.addEventListener("resize", updateTrackPosition);

    return () => window.removeEventListener("resize", updateTrackPosition);
  }, [currentIndex, visibleCount, testimonials.length]);

  if (!loading && testimonials.length === 0) {
    return null;
  }

  return (
    <section
      ref={sectionRef}
      className={`AboutClient ${inView ? "AboutClient-visible" : ""}`}
      aria-labelledby="AboutClient-heading"
    >
      <div className="AboutClient-container">
        {/* Heading */}
        <header className="AboutClient-header">
          <div className="AboutClient-heading">
            <span className="AboutClient-eyebrow">
              WORDS FROM OUR COMMUNITY
            </span>

            <h2 id="AboutClient-heading" className="AboutClient-title">
              Client
              <span className="AboutClient-titleAccent"> Acknowledgment</span>
            </h2>

            <p className="AboutClient-subtitle">
              Discover genuine stories and appreciation from collectors and art
              enthusiasts across our community.
            </p>
          </div>

          <div className="AboutClient-trust">
            <div className="AboutClient-trustStars" aria-hidden="true">
              {"★★★★★"}
            </div>
            <p className="AboutClient-trustText">
              Loved by art enthusiasts &amp; collectors worldwide
            </p>
          </div>
        </header>

        {/* Smooth 3-card slider */}
        <div
          className="AboutClient-viewport"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >
          <div className="AboutClient-track" ref={trackRef}>
            {testimonials.map((testimonial, index) => (
              <article
                key={testimonial.id}
                ref={index === 0 ? cardRef : null}
                className="AboutClient-card"
              >
                <div className="AboutClient-cardTop">
                  <span className="AboutClient-tag">CUSTOMER STORY</span>

                  <span className="AboutClient-quoteMark" aria-hidden="true">
                    “
                  </span>
                </div>

                <div className="AboutClient-cardHeading">
                  <h3 className="AboutClient-cardTitle">
                    {testimonial.title}
                  </h3>

                  <span
                    className="AboutClient-stars"
                    aria-label={`${testimonial.rating} out of 5 stars`}
                  >
                    {Array.from({ length: testimonial.rating }, () => "★").join(" ")}
                  </span>
                </div>

                <p className="AboutClient-review">
                  “{testimonial.text}”
                </p>

                <div className="AboutClient-divider" />

                <footer className="AboutClient-cardFooter">
                  <div className="AboutClient-author">
                    <div className="AboutClient-avatarWrap">
                      {testimonial.image ? (
                        <img
                          className="AboutClient-avatar"
                          src={testimonial.image}
                          alt={testimonial.name}
                          loading="lazy"
                          decoding="async"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                            if (event.currentTarget.nextElementSibling) {
                              event.currentTarget.nextElementSibling.style.display = "grid";
                            }
                          }}
                        />
                      ) : null}

                      <span
                        className="AboutClient-avatarFallback"
                        style={{ display: testimonial.image ? undefined : "grid" }}
                        aria-hidden="true"
                      >
                        {testimonial.initials}
                      </span>
                    </div>

                    <div className="AboutClient-authorInfo">
                      <h4 className="AboutClient-authorName">
                        {testimonial.name}
                      </h4>
                      <p className="AboutClient-authorRole">
                        {testimonial.role}
                      </p>
                    </div>
                  </div>

                  <time className="AboutClient-date">
                    {testimonial.date}
                  </time>
                </footer>

                <span className="AboutClient-cardAccent" aria-hidden="true" />
              </article>
            ))}
          </div>
        </div>

        {/* Minimal progress indicator; no arrow buttons */}
        {maxIndex > 0 && (
          <div className="AboutClient-bottom">
            <div
              className="AboutClient-progress"
              role="group"
              aria-label="Choose testimonial"
            >
              {Array.from({ length: maxIndex + 1 }, (_, index) => (
                <button
                  key={index}
                  type="button"
                  className={`AboutClient-progressDot ${
                    currentIndex === index ? "AboutClient-progressDotActive" : ""
                  }`}
                  onClick={() => setCurrentIndex(index)}
                  aria-label={`Show testimonial set ${index + 1}`}
                  aria-pressed={currentIndex === index}
                />
              ))}
            </div>

            <span className="AboutClient-bottomText">
              REAL EXPERIENCES. LASTING IMPRESSIONS.
            </span>
          </div>
        )}
      </div>
    </section>
  );
};

export default AboutClient;
