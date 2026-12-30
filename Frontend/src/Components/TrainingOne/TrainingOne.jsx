import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Star,
  Check,
  ArrowRight,
  MapPin,
  Palette,
  GraduationCap,
  Sparkles,
  Monitor,
  IndianRupee,
  X,
  Send,
  CalendarDays,
  Clock,
  User,
} from "lucide-react";
const API_BASE_URL = (import.meta.env.VITE_API_URL || import.meta.env.VITE_BACKEND_URL || "").replace(/\/+$/, "");
const R2_PUBLIC_URL = (import.meta.env.VITE_R2_PUBLIC_URL || "").replace(/\/+$/, "");
const TRAINING_COURSES_API_URL = `${API_BASE_URL}/api/training-courses`;
const COURSE_ENQUIRIES_API_URL = `${API_BASE_URL}/api/course-enquiries`;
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
import "./TrainingOne.css";


const toCourseSlug = (title = "") =>
  String(title)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const TrainingOne = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [enquiryError, setEnquiryError] = useState("");

  // Fetch real courses from database
  useEffect(() => {
    let isMounted = true;

    const fetchCourses = async () => {
      try {
        const res = await fetch(`${TRAINING_COURSES_API_URL}?status=Active&_t=${Date.now()}`);
        const data = await res.json();

        if (isMounted && data.success && Array.isArray(data.data)) {
          const mapped = data.data.map((c) => ({
            id: c._id,
            title: c.title,
            description: c.description,
            location: c.location,
            mode: c.mode,
            courseFee: Number(c.courseFee) || 0,
            discountFee: Number(c.discountFee || c.courseFee) || 0,
            image: formatImageUrl(c.image) || "",
            featured: Boolean(c.featured),
            category: c.category,
            level: c.level,
            duration: c.duration,
            instructor: c.instructor,
          }));
          setCourses(mapped);
        }
      } catch (err) {
        console.error("Failed to load courses from API:", err);
        if (isMounted) setCourses([]);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchCourses();

    return () => {
      isMounted = false;
    };
  }, []);

  const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price || 0);

  const calculateDiscount = (courseFee, discountFee) => {
    if (!courseFee || !discountFee || courseFee <= discountFee) return 0;
    return Math.round(((courseFee - discountFee) / courseFee) * 100);
  };

  const openEnquiry = (course) => {
    setSelectedCourse(course);
    setSubmitted(false);
    setEnquiryError("");
  };

  const closeEnquiry = () => {
    setSelectedCourse(null);
    setSubmitted(false);
    setEnquiryError("");
  };

  const handleEnquirySubmit = async (event) => {
    event.preventDefault();
    setEnquiryError("");

    const formData = new FormData(event.currentTarget);

    const enquiryData = {
      courseId: selectedCourse.id,
      courseName: selectedCourse.title,
      courseFee: selectedCourse.discountFee,
      name: String(formData.get("name") || "").trim(),
      age: Number(formData.get("age")),
      experience: formData.get("experience") || "No",
      location: String(formData.get("location") || "").trim(),
      phone: String(formData.get("phone") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      message: String(formData.get("message") || "").trim(),
    };

    try {
      setSubmitting(true);
      const res = await fetch(COURSE_ENQUIRIES_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(enquiryData),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSubmitted(true);
      } else {
        setEnquiryError(data.message || "Failed to submit enquiry. Please try again.");
      }
    } catch (err) {
      console.error("Enquiry submission error:", err);
      setEnquiryError("Network error while submitting enquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="TrainingOne">
      {/* Hero Section */}
      <section className="TrainingOne-hero">
        <div className="TrainingOne-container">
          <nav className="TrainingOne-breadcrumb" aria-label="Breadcrumb">
            <a href="/">Home</a>
            <span className="TrainingOne-breadcrumbSeparator">/</span>
            <a href="/training-and-course">Art Classes</a>
            <span className="TrainingOne-breadcrumbSeparator">/</span>
            <span className="TrainingOne-breadcrumbCurrent">India</span>
          </nav>

          <div className="TrainingOne-heroContent">
            <span className="TrainingOne-heroEyebrow">
              <Palette size={17} />
              Discover your creative side
            </span>

            <h1 className="TrainingOne-title">
              Art Classes &amp; Training in India
            </h1>

            <p className="TrainingOne-description">
              Find drawing, painting, craft, pottery, and traditional folk art classes in
              India for children, teens, and adults. Explore courses,
              compare fees, and enquire directly with master instructors.
            </p>

            <div className="TrainingOne-heroHighlights">
              <span><Check size={15} /> All skill levels</span>
              <span><Check size={15} /> Online &amp; offline studios</span>
              <span><Check size={15} /> Hands-on creative learning</span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="TrainingOne-featured">
        <div className="TrainingOne-container">
          <div className="TrainingOne-sectionHeader">
            <div className="TrainingOne-sectionHeading">
              <span className="TrainingOne-sectionIcon">
                <Star size={17} fill="currentColor" />
              </span>

              <div>
                <h2 className="TrainingOne-sectionTitle">
                  Featured Art Classes &amp; Workshops
                </h2>
                <p className="TrainingOne-sectionSubtitle">
                  Explore master workshops and discover the right artistic journey for you.
                </p>
              </div>
            </div>
          </div>

          {loading ? (
            <div style={{ textAlign: "center", padding: "60px 20px", color: "#776c5f" }}>
              Loading art classes and workshops...
            </div>
          ) : courses.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 20px", color: "#776c5f" }}>
              No art classes or workshops available right now.
            </div>
          ) : (
          <div className="TrainingOne-grid">
            {courses.map((artClass) => {
              const discount = calculateDiscount(
                artClass.courseFee,
                artClass.discountFee
              );

              return (
                <article
                  className="TrainingOne-card"
                  key={artClass.id}
                  onClick={() =>
                    navigate(`/training-and-course/${toCourseSlug(artClass.title)}`)
                  }
                  style={{ cursor: "pointer" }}
                >
                  {/* Course Image */}
                  <div className="TrainingOne-cardImageWrapper">
                    <img
                      className="TrainingOne-cardImage"
                      src={artClass.image}
                      alt={artClass.title}
                      loading="lazy"
                    />

                    {artClass.featured && (
                      <span className="TrainingOne-featuredBadge">
                        <Star size={12} fill="currentColor" />
                        Featured
                      </span>
                    )}

                    <span
                      className={`TrainingOne-formatBadge ${
                        artClass.mode === "Online"
                          ? "TrainingOne-formatBadge--online"
                          : "TrainingOne-formatBadge--offline"
                      }`}
                    >
                      {artClass.mode === "Online" ? (
                        <Monitor size={13} />
                      ) : (
                        <MapPin size={13} />
                      )}
                      {artClass.mode}
                    </span>

                    {discount > 0 && (
                      <span className="TrainingOne-discountBadge">
                        {discount}% OFF
                      </span>
                    )}
                  </div>

                  {/* Course Details */}
                  <div className="TrainingOne-cardBody">
                    <h3 className="TrainingOne-cardTitle">
                      {artClass.title}
                    </h3>

                    <p className="TrainingOne-cardDescription">
                      {(artClass.description || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()}
                    </p>

                    {/* Course Location */}
                    <div className="TrainingOne-cardLocation">
                      <span className="TrainingOne-locationIcon">
                        <MapPin size={16} />
                      </span>

                      <div className="TrainingOne-locationDetails">
                        <span className="TrainingOne-locationLabel">
                          Course Location
                        </span>
                        <strong title={artClass.location}>
                          {artClass.location || "Madhapur, Hyderabad"}
                        </strong>
                      </div>
                    </div>

                    {/* Course Fees */}
                    <div className="TrainingOne-priceBox">
                      <div className="TrainingOne-priceItem">
                        <span className="TrainingOne-priceLabel">
                          Course Fee
                        </span>
                        <span className="TrainingOne-originalPrice">
                          {formatPrice(artClass.courseFee)}
                        </span>
                      </div>

                      <div className="TrainingOne-priceItem TrainingOne-priceItem--discount">
                        <span className="TrainingOne-priceLabel">
                          Discounted Fee
                        </span>
                        <strong className="TrainingOne-discountPrice">
                          {formatPrice(artClass.discountFee)}
                        </strong>
                      </div>
                    </div>

                    {/* Enquiry Button */}
                    <button
                      type="button"
                      className="TrainingOne-enquiryButton"
                      onClick={(e) => {
                        e.stopPropagation();
                        openEnquiry(artClass);
                      }}
                    >
                      Enquiry Now
                      <ArrowRight size={17} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
          )}

          {/* Bottom Information */}
          <div className="TrainingOne-bottomNote">
            <div className="TrainingOne-bottomIcon">
              <GraduationCap size={23} />
            </div>

            <div className="TrainingOne-bottomText">
              <h3>Make time for your creativity</h3>
              <p>
                Explore art, learn new skills and discover the artist within you.
              </p>
            </div>

            <Sparkles
              className="TrainingOne-bottomSparkle"
              size={27}
            />
          </div>
        </div>
      </section>

      {/* Enquiry Modal */}
      {selectedCourse && (
        <div
          className="TrainingOne-modalOverlay"
          onClick={closeEnquiry}
        >
          <div
            className="TrainingOne-modal"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="TrainingOne-modalTitle"
          >
            <button
              type="button"
              className="TrainingOne-modalClose"
              onClick={closeEnquiry}
              aria-label="Close enquiry form"
            >
              <X size={21} />
            </button>

            {!submitted ? (
              <>
                <div className="TrainingOne-modalHeader">
                  <span className="TrainingOne-modalIcon">
                    <Send size={21} />
                  </span>

                  <div>
                    <h2 id="TrainingOne-modalTitle">
                      Course Enquiry
                    </h2>
                    <p>
                      Fill in your details and enquire about this course.
                    </p>
                  </div>
                </div>

                <div className="TrainingOne-selectedCourse">
                  <img
                    src={selectedCourse.image}
                    alt={selectedCourse.title}
                  />

                  <div>
                    <h3>{selectedCourse.title}</h3>
                    <div className="TrainingOne-modalCourseMeta">
                      <span className="TrainingOne-modalMetaItem">
                        <strong>Mode:</strong> {selectedCourse.mode || "Online"}
                      </span>
                      <span className="TrainingOne-metaDot">•</span>
                      <span className="TrainingOne-modalMetaItem">
                        <strong>Location:</strong> {selectedCourse.location || "Not specified"}
                      </span>
                    </div>
                    <span>
                      {formatPrice(selectedCourse.discountFee)} discounted fee
                    </span>
                  </div>
                </div>

                {enquiryError && (
                  <div style={{ padding: "10px 14px", background: "#fef2f2", color: "#b91c1c", border: "1px solid #fecaca", borderRadius: "8px", fontSize: "0.85rem", marginBottom: "12px" }}>
                    {enquiryError}
                  </div>
                )}

                <form
                  className="TrainingOne-enquiryForm"
                  onSubmit={handleEnquirySubmit}
                >
                  {/* Name and Age */}
                  <div className="TrainingOne-formRow">
                    <div className="TrainingOne-formGroup">
                      <label htmlFor="TrainingOne-name">
                        Full Name <span>*</span>
                      </label>
                      <input
                        id="TrainingOne-name"
                        name="name"
                        type="text"
                        placeholder="Enter your full name"
                        autoComplete="name"
                        required
                      />
                    </div>

                    <div className="TrainingOne-formGroup">
                      <label htmlFor="TrainingOne-age">
                        Age <span>*</span>
                      </label>
                      <input
                        id="TrainingOne-age"
                        name="age"
                        type="number"
                        min="3"
                        max="100"
                        placeholder="Enter your age"
                        required
                      />
                    </div>
                  </div>

                  {/* Experience */}
                  <div className="TrainingOne-formGroup">
                    <label htmlFor="TrainingOne-experience">
                      Do you have any previous experience? <span>*</span>
                    </label>

                    <select
                      id="TrainingOne-experience"
                      name="experience"
                      defaultValue=""
                      required
                    >
                      <option value="" disabled>
                        Select your experience
                      </option>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>

                  {/* Location */}
                  <div className="TrainingOne-formGroup">
                    <label htmlFor="TrainingOne-location">
                      Current Location <span>*</span>
                    </label>

                    <input
                      id="TrainingOne-location"
                      name="location"
                      type="text"
                      placeholder="Enter your city or location"
                      autoComplete="address-level2"
                      required
                    />
                  </div>

                  {/* Phone and Email */}
                  <div className="TrainingOne-formRow">
                    <div className="TrainingOne-formGroup">
                      <label htmlFor="TrainingOne-phone">
                        Phone Number <span>*</span>
                      </label>

                      <input
                        id="TrainingOne-phone"
                        name="phone"
                        type="tel"
                        placeholder="Enter 10-digit phone number"
                        autoComplete="tel"
                        required
                      />
                    </div>

                    <div className="TrainingOne-formGroup">
                      <label htmlFor="TrainingOne-email">
                        Email Address <span>*</span>
                      </label>

                      <input
                        id="TrainingOne-email"
                        name="email"
                        type="email"
                        placeholder="Enter your email address"
                        autoComplete="email"
                        required
                      />
                    </div>
                  </div>

                  {/* Message */}
                  <div className="TrainingOne-formGroup">
                    <label htmlFor="TrainingOne-message">
                      Any Message?
                    </label>

                    <textarea
                      id="TrainingOne-message"
                      name="message"
                      rows="4"
                      placeholder="Write your message or questions here..."
                    />
                  </div>

                  <button
                    type="submit"
                    className="TrainingOne-submitButton"
                    disabled={submitting}
                  >
                    {submitting ? "Submitting Enquiry..." : "Submit Enquiry"}
                    <Send size={17} />
                  </button>
                </form>
              </>
            ) : (
              <div className="TrainingOne-success">
                <span className="TrainingOne-successIcon">
                  <Check size={34} />
                </span>

                <h2>Enquiry Submitted!</h2>
                <p>
                  Thank you! Your enquiry has been received for{" "}
                  <strong>{selectedCourse.title}</strong>. Our admissions team will get in touch with you shortly with schedule and onboarding details.
                </p>

                <button
                  type="button"
                  className="TrainingOne-submitButton"
                  onClick={closeEnquiry}
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
};

export default TrainingOne;