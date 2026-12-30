import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  Clock,
  GraduationCap,
  MapPin,
  Monitor,
  Palette,
  Send,
  Star,
  Users,
  X,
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
import "./TrainingDetails.css";
import "../../Components/TrainingOne/TrainingOne.css";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=900&q=85";

export const toCourseSlug = (title = "") =>
  String(title)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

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

const getYouTubeEmbedUrl = (url = "") => {
  if (!url || typeof url !== "string") return "";
  const trimmed = url.trim();
  const match =
    trimmed.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{6,15})/) ||
    null;
  if (match && match[1]) {
    return `https://www.youtube.com/embed/${match[1]}`;
  }
  return "";
};

const TrainingDetails = () => {
  const { courseSlug } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [otherCourses, setOtherCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  // Enquiry Modal state
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [enquiryError, setEnquiryError] = useState("");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [courseSlug]);

  useEffect(() => {
    let isMounted = true;

    const loadCourseData = async () => {
      try {
        setLoading(true);
        setNotFound(false);

        const [detailRes, listRes] = await Promise.all([
          fetch(`${TRAINING_COURSES_API_URL}/${encodeURIComponent(courseSlug || "")}?_t=${Date.now()}`),
          fetch(`${TRAINING_COURSES_API_URL}?status=Active&_t=${Date.now()}`),
        ]);

        const detailJson = await detailRes.json().catch(() => ({}));
        const listJson = await listRes.json().catch(() => ({}));

        if (!isMounted) return;

        let found = detailRes.ok && detailJson.success ? detailJson.data : null;

        const allActive =
          listJson.success && Array.isArray(listJson.data) ? listJson.data : [];

        if (!found && allActive.length > 0) {
          const target = toCourseSlug(decodeURIComponent(courseSlug || ""));
          found = allActive.find((c) => toCourseSlug(c.title) === target) || null;
        }

        if (!found) {
          setNotFound(true);
          setCourse(null);
        } else {
          setCourse({
            id: found._id || found.id,
            title: found.title,
            description: found.description || "",
            location: found.location || "Online",
            mode: found.mode || "Offline",
            courseFee: Number(found.courseFee) || 0,
            discountFee: Number(found.discountFee || found.courseFee) || 0,
            image: formatImageUrl(found.image) || FALLBACK_IMAGE,
            category: found.category || "Art & Culture",
            level: found.level || "All Levels",
            duration: found.duration || "4 Weeks",
            instructor: found.instructor || "Master Artisan",
            batchSize: found.batchSize || "15 Students",
            featured: Boolean(found.featured),
            youtubeUrl: found.youtubeUrl || "",
            highlights:
              Array.isArray(found.highlights) && found.highlights.length > 0
                ? found.highlights
                : [
                    "All skill levels welcome",
                    "Practical hands-on training",
                    "Artisan certification",
                  ],
          });

          const others = allActive
            .filter((c) => String(c._id) !== String(found._id))
            .slice(0, 3)
            .map((c) => ({
              id: c._id,
              title: c.title,
              mode: c.mode || "Offline",
              location: c.location || "Online",
              courseFee: Number(c.courseFee) || 0,
              discountFee: Number(c.discountFee || c.courseFee) || 0,
              image: formatImageUrl(c.image) || FALLBACK_IMAGE,
            }));
          setOtherCourses(others);
        }
      } catch (err) {
        console.error("Failed to fetch training course details:", err);
        if (isMounted) setNotFound(true);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadCourseData();

    return () => {
      isMounted = false;
    };
  }, [courseSlug]);

  const openEnquiry = () => {
    setEnquiryOpen(true);
    setSubmitted(false);
    setEnquiryError("");
  };

  const closeEnquiry = () => {
    setEnquiryOpen(false);
    setSubmitted(false);
    setEnquiryError("");
  };

  const handleEnquirySubmit = async (event) => {
    event.preventDefault();
    if (!course) return;
    setEnquiryError("");

    const formData = new FormData(event.currentTarget);

    const enquiryData = {
      courseId: course.id,
      courseName: course.title,
      courseFee: course.discountFee,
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
        setEnquiryError(
          data.message || "Failed to submit enquiry. Please try again."
        );
      }
    } catch (err) {
      console.error("Enquiry submission error:", err);
      setEnquiryError("Network error while submitting enquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="TrainingDetails">
        <div className="TrainingDetails-container TrainingDetails-state">
          <div className="TrainingDetails-spinner" />
          <p>Loading course details...</p>
        </div>
      </main>
    );
  }

  if (notFound || !course) {
    return (
      <main className="TrainingDetails">
        <div className="TrainingDetails-container TrainingDetails-state">
          <h2>Training / Course Not Found</h2>
          <p>The workshop or course you are looking for is unavailable.</p>
          <Link to="/training-and-course" className="TrainingDetails-backBtn">
            <ArrowLeft size={16} /> Back to All Training &amp; Courses
          </Link>
        </div>
      </main>
    );
  }

  const discountPct = calculateDiscount(course.courseFee, course.discountFee);

  return (
    <main className="TrainingDetails">
      {/* Top Hero & Breadcrumb */}
      <section className="TrainingDetails-hero">
        <div className="TrainingDetails-container">
          <nav className="TrainingDetails-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <Link to="/training-and-course">Training &amp; Course</Link>
            <span>/</span>
            <span className="TrainingDetails-breadcrumbCurrent">
              {course.title}
            </span>
          </nav>

          <div className="TrainingDetails-heroGrid">
            {/* Left: Image */}
            <div className="TrainingDetails-mediaWrap">
              <img
                src={course.image}
                alt={course.title}
                className="TrainingDetails-heroImg"
              />
              <div className="TrainingDetails-badges">
                {course.featured && (
                  <span className="TrainingDetails-badge TrainingDetails-badge--featured">
                    <Star size={12} fill="currentColor" /> Featured
                  </span>
                )}
                <span className="TrainingDetails-badge TrainingDetails-badge--mode">
                  {course.mode === "Online" ? (
                    <Monitor size={13} />
                  ) : (
                    <MapPin size={13} />
                  )}
                  {course.mode}
                </span>
                {discountPct > 0 && (
                  <span className="TrainingDetails-badge TrainingDetails-badge--discount">
                    {discountPct}% OFF
                  </span>
                )}
              </div>
            </div>

            {/* Right: Summary & Enquiry Card */}
            <div className="TrainingDetails-summaryCard">
              <span className="TrainingDetails-catTag">
                <Palette size={14} /> {course.category}
              </span>

              <h1 className="TrainingDetails-title">{course.title}</h1>

              {typeof course.description === "string" && course.description.includes("<") ? (
                <div
                  className="TrainingDetails-lead"
                  dangerouslySetInnerHTML={{ __html: course.description }}
                />
              ) : (
                <p className="TrainingDetails-lead">{course.description}</p>
              )}

              <div className="TrainingDetails-metaGrid">
                <div className="TrainingDetails-metaItem">
                  <GraduationCap size={17} />
                  <div>
                    <small>Instructor</small>
                    <strong>{course.instructor}</strong>
                  </div>
                </div>

                <div className="TrainingDetails-metaItem">
                  <Clock size={17} />
                  <div>
                    <small>Duration</small>
                    <strong>{course.duration}</strong>
                  </div>
                </div>

                <div className="TrainingDetails-metaItem">
                  <Award size={17} />
                  <div>
                    <small>Skill Level</small>
                    <strong>{course.level}</strong>
                  </div>
                </div>

                <div className="TrainingDetails-metaItem">
                  <Users size={17} />
                  <div>
                    <small>Batch Size</small>
                    <strong>{course.batchSize}</strong>
                  </div>
                </div>

                <div className="TrainingDetails-metaItem">
                  <MapPin size={17} />
                  <div>
                    <small>Location</small>
                    <strong>{course.location}</strong>
                  </div>
                </div>

                <div className="TrainingDetails-metaItem">
                  <Monitor size={17} />
                  <div>
                    <small>Training Mode</small>
                    <strong>{course.mode}</strong>
                  </div>
                </div>
              </div>

              <div className="TrainingDetails-feeBar">
                <div>
                  <span className="TrainingDetails-feeLabel">Course Fee</span>
                  <div className="TrainingDetails-feeValues">
                    <strong className="TrainingDetails-discountFee">
                      {formatPrice(course.discountFee)}
                    </strong>
                    {discountPct > 0 && (
                      <del className="TrainingDetails-origFee">
                        {formatPrice(course.courseFee)}
                      </del>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  className="TrainingDetails-enquiryBtn"
                  onClick={openEnquiry}
                >
                  Enquiry Now <ArrowRight size={17} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Course Highlights & Curriculum Info */}
      <section className="TrainingDetails-highlightsSection">
        <div className="TrainingDetails-container">
          <div className="TrainingDetails-highlightsCard">
            <h2>What You Will Learn &amp; Course Highlights</h2>
            {course.highlights.length === 1 &&
            typeof course.highlights[0] === "string" &&
            /<[a-z][\s\S]*>/i.test(course.highlights[0]) ? (
              <div
                className="TrainingDetails-highlightsRich"
                dangerouslySetInnerHTML={{ __html: course.highlights[0] }}
              />
            ) : (
              <ul className="TrainingDetails-highlightsList">
                {course.highlights.map((item, idx) => (
                  <li key={idx}>
                    <span className="TrainingDetails-checkCircle">
                      <Check size={14} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* Course Preview Video (YouTube) */}
      {getYouTubeEmbedUrl(course.youtubeUrl) && (
        <section className="TrainingDetails-videoSection">
          <div className="TrainingDetails-container">
            <div className="TrainingDetails-videoCard">
              <h2>Course Preview Video</h2>
              <div className="TrainingDetails-videoWrap">
                <iframe
                  src={getYouTubeEmbedUrl(course.youtubeUrl)}
                  title={`${course.title} Video Preview`}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Other Courses */}
      {otherCourses.length > 0 && (
        <section className="TrainingDetails-relatedSection">
          <div className="TrainingDetails-container">
            <div className="TrainingDetails-relatedHead">
              <h2>Explore More Art Classes &amp; Workshops</h2>
              <Link to="/training-and-course" className="TrainingDetails-viewAll">
                View All <ArrowRight size={15} />
              </Link>
            </div>

            <div className="TrainingDetails-relatedGrid">
              {otherCourses.map((item) => (
                <article
                  key={item.id}
                  className="TrainingDetails-relatedCard"
                  onClick={() =>
                    navigate(`/training-and-course/${toCourseSlug(item.title)}`)
                  }
                >
                  <img src={item.image} alt={item.title} />
                  <div className="TrainingDetails-relatedBody">
                    <span className="TrainingDetails-relatedMode">
                      {item.mode} • {item.location}
                    </span>
                    <h3>{item.title}</h3>
                    <strong>{formatPrice(item.discountFee)}</strong>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Enquiry Modal (Same backend integration as TrainingOne) */}
      {enquiryOpen && (
        <div className="TrainingOne-modalOverlay" onClick={closeEnquiry}>
          <div
            className="TrainingOne-modal"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="TrainingDetails-modalTitle"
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
                    <h2 id="TrainingDetails-modalTitle">Course Enquiry</h2>
                    <p>Fill in your details and enquire about this course.</p>
                  </div>
                </div>

                <div className="TrainingOne-selectedCourse">
                  <img src={course.image} alt={course.title} />
                  <div>
                    <h3>{course.title}</h3>
                    <div className="TrainingOne-modalCourseMeta">
                      <span className="TrainingOne-modalMetaItem">
                        <strong>Mode:</strong> {course.mode}
                      </span>
                      <span className="TrainingOne-metaDot">•</span>
                      <span className="TrainingOne-modalMetaItem">
                        <strong>Location:</strong> {course.location}
                      </span>
                    </div>
                    <span>{formatPrice(course.discountFee)} discounted fee</span>
                  </div>
                </div>

                {enquiryError && (
                  <div
                    style={{
                      padding: "10px 14px",
                      background: "#fef2f2",
                      color: "#b91c1c",
                      border: "1px solid #fecaca",
                      borderRadius: "8px",
                      fontSize: "0.85rem",
                      marginBottom: "12px",
                    }}
                  >
                    {enquiryError}
                  </div>
                )}

                <form
                  className="TrainingOne-enquiryForm"
                  onSubmit={handleEnquirySubmit}
                >
                  <div className="TrainingOne-formRow">
                    <div className="TrainingOne-formGroup">
                      <label htmlFor="TrainingDetails-name">
                        Full Name <span>*</span>
                      </label>
                      <input
                        id="TrainingDetails-name"
                        name="name"
                        type="text"
                        placeholder="Enter your full name"
                        autoComplete="name"
                        required
                      />
                    </div>

                    <div className="TrainingOne-formGroup">
                      <label htmlFor="TrainingDetails-age">
                        Age <span>*</span>
                      </label>
                      <input
                        id="TrainingDetails-age"
                        name="age"
                        type="number"
                        min="3"
                        max="100"
                        placeholder="Enter your age"
                        required
                      />
                    </div>
                  </div>

                  <div className="TrainingOne-formGroup">
                    <label htmlFor="TrainingDetails-experience">
                      Do you have any previous experience? <span>*</span>
                    </label>
                    <select
                      id="TrainingDetails-experience"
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

                  <div className="TrainingOne-formGroup">
                    <label htmlFor="TrainingDetails-location">
                      Current Location <span>*</span>
                    </label>
                    <input
                      id="TrainingDetails-location"
                      name="location"
                      type="text"
                      placeholder="Enter your city or location"
                      autoComplete="address-level2"
                      required
                    />
                  </div>

                  <div className="TrainingOne-formRow">
                    <div className="TrainingOne-formGroup">
                      <label htmlFor="TrainingDetails-phone">
                        Phone Number <span>*</span>
                      </label>
                      <input
                        id="TrainingDetails-phone"
                        name="phone"
                        type="tel"
                        placeholder="Enter 10-digit phone number"
                        autoComplete="tel"
                        required
                      />
                    </div>

                    <div className="TrainingOne-formGroup">
                      <label htmlFor="TrainingDetails-email">
                        Email Address <span>*</span>
                      </label>
                      <input
                        id="TrainingDetails-email"
                        name="email"
                        type="email"
                        placeholder="Enter your email address"
                        autoComplete="email"
                        required
                      />
                    </div>
                  </div>

                  <div className="TrainingOne-formGroup">
                    <label htmlFor="TrainingDetails-message">
                      Any Message?
                    </label>
                    <textarea
                      id="TrainingDetails-message"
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
                <h2>Enquiry Submitted</h2>
                <p>
                  Thank you for enquiring about{" "}
                  <strong>{course.title}</strong>. Our course coordinator will
                  contact you soon.
                </p>
                <button
                  type="button"
                  className="TrainingOne-successButton"
                  onClick={closeEnquiry}
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
};

export default TrainingDetails;
