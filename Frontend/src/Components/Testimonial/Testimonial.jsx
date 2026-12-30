
import React, { useEffect, useState } from "react";

import {
  FaQuoteRight,
  FaChevronLeft,
  FaChevronRight,
  FaStar,
} from "react-icons/fa";
const API_BASE_URL = (import.meta.env.VITE_API_URL || import.meta.env.VITE_BACKEND_URL || "").replace(/\/+$/, "");
const FEEDBACK_API_URL = `${API_BASE_URL}/api/feedback`;

import { FEEDBACK_API_URL } from "../../config/api";
import "./Testimonial.css";

// ==========================================
// TESTIMONIAL IMAGES
// ==========================================

import image1 from "../../assets/testimonial-1.png";
import image2 from "../../assets/testimonial-2.png";
import image3 from "../../assets/testimonial-3.png";

const testimonialImages = [image1, image2, image3];

const Testimonial = () => {
  const [testimonials, setTestimonials] = useState([]);
  const [slideIndex, setSlideIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  // ==========================================
  // FETCH CUSTOMER REVIEWS
  // ==========================================

  useEffect(() => {
    let isMounted = true;

    const fetchTestimonials = async () => {
      try {
        setLoading(true);

        let feedbacks = [];

        // Fetch approved reviews
        const response = await fetch(
          `${FEEDBACK_API_URL}?status=Approved&_t=${Date.now()}`
        );

        const result = await response.json();

        if (
          result?.success &&
          Array.isArray(result.data) &&
          result.data.length > 0
        ) {
          feedbacks = result.data;
        }

        // Fallback: Fetch all reviews
        if (feedbacks.length === 0) {
          try {
            const allResponse = await fetch(
              `${FEEDBACK_API_URL}?_t=${Date.now()}`
            );

            const allResult = await allResponse.json();

            if (
              allResult?.success &&
              Array.isArray(allResult.data)
            ) {
              feedbacks = allResult.data;
            }
          } catch (error) {
            console.warn("Unable to fetch all reviews:", error);
          }
        }

        if (!isMounted) return;

        const mappedReviews = feedbacks.map((item, index) => {
          const name =
            item.name || item.author || "Art Connoisseur";

          const initials = name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((word) => word.charAt(0).toUpperCase())
            .join("");

          let formattedDate = "";

          if (item.date) {
            formattedDate = item.date;
          } else if (item.createdAt) {
            const date = new Date(item.createdAt);

            formattedDate = !isNaN(date.getTime())
              ? date.toISOString().slice(0, 10)
              : "";
          }

          return {
            id: item._id || item.id || index,

            title:
              item.title || "Beautiful Art Collection",

            message:
              item.comment ||
              "Beautiful collection and excellent quality.",

            name,

            role: "Verified Art Collector",

            rating: Math.min(
              5,
              Math.max(0, Number(item.rating) || 5)
            ),

            date: formattedDate,

            initials: initials || "AC",

            avatar:
              item.avatar &&
              (item.avatar.startsWith("http") ||
                item.avatar.startsWith("/"))
                ? item.avatar
                : "",
          };
        });

        setTestimonials(mappedReviews);
        setSlideIndex(0);

      } catch (error) {
        console.error("Failed to load testimonials:", error);

        if (isMounted) {
          setTestimonials([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchTestimonials();

    return () => {
      isMounted = false;
    };
  }, []);

  // ==========================================
  // AUTOMATIC SLIDER
  // BOTH SIDES MOVE EVERY 3 SECONDS
  // ==========================================

  useEffect(() => {
    const interval = window.setInterval(() => {
      setSlideIndex((current) => current + 1);
    }, 3000);

    return () => window.clearInterval(interval);
  }, []);

  // ==========================================
  // NEXT SLIDE
  // ==========================================

  const showNext = () => {
    setSlideIndex((current) => current + 1);
  };

  // ==========================================
  // PREVIOUS SLIDE
  // ==========================================

  const showPrevious = () => {
    setSlideIndex((current) => Math.max(0, current - 1));
  };

  // ==========================================
  // CURRENT IMAGE AND REVIEW
  // ==========================================

  const imageIndex = slideIndex % testimonialImages.length;

  const reviewIndex =
    testimonials.length > 0
      ? slideIndex % testimonials.length
      : 0;

  const currentReview = testimonials[reviewIndex];

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <section
      className="Testimonial"
      aria-label="Customer Testimonials"
    >
      <div className="Testimonial-container">

        {/* =====================================
            LEFT IMAGE SLIDER
        ===================================== */}

        <div className="Testimonial-visual">

          <div
            className="Testimonial-image-track"
            style={{
              transform: `translateX(-${imageIndex * 100}%)`,
            }}
          >
            {testimonialImages.map((image, index) => (
              <div
                className="Testimonial-image-slide"
                key={index}
              >
                <img
                  src={image}
                  alt={`Artwork collection ${index + 1}`}
                  className="Testimonial-image"
                  loading="lazy"
                />
              </div>
            ))}
          </div>

          {/* IMAGE DOTS */}

          <div className="Testimonial-image-dots">
            {testimonialImages.map((_, index) => (
              <button
                key={index}
                type="button"
                className={`Testimonial-dot ${
                  imageIndex === index ? "active" : ""
                }`}
                onClick={() => {
                  setSlideIndex(index);
                }}
                aria-label={`Show image ${index + 1}`}
              />
            ))}
          </div>

          {/* IMAGE COUNTER */}

          <div className="Testimonial-image-count">
            0{imageIndex + 1} / 0{testimonialImages.length}
          </div>

        </div>

        {/* =====================================
            RIGHT REVIEW SLIDER
        ===================================== */}

        <div className="Testimonial-content">

          <div className="Testimonial-review-viewport">

            {loading ? (

              <div className="Testimonial-loading">
                <span className="Testimonial-spinner" />
                <p>Loading customer reviews...</p>
              </div>

            ) : testimonials.length > 0 ? (

              <div
                className="Testimonial-review-track"
                style={{
                  transform: `translateX(-${reviewIndex * 100}%)`,
                }}
              >

                {testimonials.map((testimonial) => (

                  <article
                    className="Testimonial-card"
                    key={testimonial.id}
                  >

                    {/* QUOTE ICON */}

                    <FaQuoteRight
                      className="Testimonial-quote-icon"
                    />

                    {/* STAR RATING */}

                    <div className="Testimonial-stars">
                      {Array.from({
                        length: testimonial.rating,
                      }).map((_, index) => (
                        <FaStar key={index} />
                      ))}
                    </div>

                    {/* TITLE */}

                    <h3 className="Testimonial-card-title">
                      {testimonial.title}
                    </h3>

                    {/* CUSTOMER MESSAGE */}

                    <p className="Testimonial-message">
                      "{testimonial.message}"
                    </p>

                    {/* DIVIDER */}

                    <div className="Testimonial-card-divider" />

                    {/* CUSTOMER DETAILS */}

                    <div className="Testimonial-reviewer">

                      {testimonial.avatar ? (
                        <img
                          className="Testimonial-avatar"
                          src={testimonial.avatar}
                          alt={testimonial.name}
                          loading="lazy"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <div className="Testimonial-avatar-initials">
                          {testimonial.initials}
                        </div>
                      )}

                      <div className="Testimonial-reviewer-info">

                        <h4 className="Testimonial-reviewer-name">
                          {testimonial.name}
                        </h4>

                        <p className="Testimonial-reviewer-role">
                          {testimonial.role}
                        </p>

                      </div>

                      {testimonial.date && (
                        <time className="Testimonial-date">
                          {testimonial.date}
                        </time>
                      )}

                    </div>

                  </article>

                ))}

              </div>

            ) : (

              <div className="Testimonial-empty-state">

                <FaQuoteRight className="Testimonial-quote-icon" />

                <div className="Testimonial-stars">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <FaStar key={star} />
                  ))}
                </div>

                <h3 className="Testimonial-card-title">
                  Beautiful Art Collection
                </h3>

                <p className="Testimonial-message">
                  Discover our beautiful art collection,
                  premium craftsmanship and timeless heritage.
                </p>

                <div className="Testimonial-card-divider" />

                <div className="Testimonial-reviewer">
                  <div className="Testimonial-avatar-initials">
                    AC
                  </div>

                  <div className="Testimonial-reviewer-info">
                    <h4 className="Testimonial-reviewer-name">
                      Art Collectors
                    </h4>

                    <p className="Testimonial-reviewer-role">
                      Our Valued Customers
                    </p>
                  </div>
                </div>

              </div>

            )}

          </div>

          {/* =====================================
              NAVIGATION BUTTONS
          ===================================== */}

          <div className="Testimonial-controls">

            <button
              type="button"
              className="Testimonial-control"
              onClick={showPrevious}
              aria-label="Previous testimonial"
              title="Previous testimonial"
            >
              <FaChevronLeft />
            </button>

            <button
              type="button"
              className="Testimonial-control"
              onClick={showNext}
              aria-label="Next testimonial"
              title="Next testimonial"
            >
              <FaChevronRight />
            </button>

          </div>

          {/* REVIEW COUNTER */}

          {testimonials.length > 0 && (
            <div className="Testimonial-counter">

              <span>
                {String(reviewIndex + 1).padStart(2, "0")}
              </span>

              <span className="Testimonial-counter-line" />

              <span>
                {String(testimonials.length).padStart(2, "0")}
              </span>

            </div>
          )}

        </div>

      </div>
    </section>
  );
};

export default Testimonial;
