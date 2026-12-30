import React, { useEffect, useRef, useState } from "react";
import contactImage from "../../assets/about-us-1.webp";
const API_BASE_URL = (import.meta.env.VITE_API_URL || import.meta.env.VITE_BACKEND_URL || "").replace(/\/+$/, "");
const ENQUIRIES_API_URL = `${API_BASE_URL}/api/enquiries`;
import "./ContactMain.css";

/* ---------------- Inline icons (no extra packages needed) ---------------- */
const iconProps = {
  viewBox: "0 0 24 24",
  width: 22,
  height: 22,
  fill: "currentColor",
  "aria-hidden": "true",
};

const PinIcon = () => (
  <svg {...iconProps}>
    <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
  </svg>
);

const PhoneIcon = () => (
  <svg {...iconProps}>
    <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2z" />
  </svg>
);

const MailIcon = () => (
  <svg {...iconProps}>
    <path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm9 7.2L4.4 7.1v.1L12 12.4l7.6-5.2v-.1L12 12.2z" />
    <path d="M4 7l8 5.5L20 7" fill="none" stroke="#fdf3e3" strokeWidth="1.6" />
  </svg>
);

const ClockIcon = () => (
  <svg {...iconProps}>
    <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 5v4.6l3.4 2-.9 1.5L11 12.4V7h2z" />
  </svg>
);

const SendIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M21.9 2.6a1 1 0 0 0-1-.2L2.7 9.6a1 1 0 0 0 .05 1.9l6.6 2.3 2.3 6.6a1 1 0 0 0 1.9.05l7.2-18.2a1 1 0 0 0-.85-1.65zM10.4 13.4l-3.9-1.4 10.3-4-6.4 5.4z" />
  </svg>
);

const ArrowIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="14"
    height="14"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M7 17L17 7M9 7h8v8" />
  </svg>
);

/* ---------------- Contact details (edit freely) ---------------- */
const ADDRESS =
  "House No. 92, Mansi Vihar, Sector 23, Sanjay Nagar, Ghaziabad, Uttar Pradesh 201002";

/* Exact pin from the Google Maps location (latitude, longitude) */
const MAP_LAT = 28.6990698;
const MAP_LNG = 77.4544211;

const MAP_EMBED = `https://www.google.com/maps?q=${MAP_LAT},${MAP_LNG}&z=17&output=embed`;

const MAP_LINK =
  "https://www.google.com/maps/place/92,+Jagriti+Vihar-2,+Mansi+Vihar,+Sector+23,+Sanjay+Nagar,+Ghaziabad,+Uttar+Pradesh+201017/@28.6990698,77.4518462,17z/data=!3m1!4b1!4m6!3m5!1s0x390cf17114cdcbbf:0xebece1e9820aac87!8m2!3d28.6990698!4d77.4544211!16s%2Fg%2F11csg0ghqn?entry=ttu&g_ep=EgoyMDI2MTIwOC4wIKXMDSoASAFQAw%3D%3D";

const details = [
  {
    id: 1,
    Icon: PinIcon,
    label: "Our Location",
    lines: [{ text: ADDRESS, href: MAP_LINK, external: true }],
    action: { label: "Get Directions", href: MAP_LINK },
  },
  {
    id: 2,
    Icon: PhoneIcon,
    label: "Call Us",
    lines: [
      { text: "+91 73025 77395", href: "tel:+917302577395" },
      { text: "+91 80762 25575", href: "tel:+918076225575" },
    ],
  },
  {
    id: 3,
    Icon: MailIcon,
    label: "Email Us",
    lines: [
      {
        text: "support@artandculture.com",
        href: "mailto:support@artandculture.com",
      },
    ],
  },
  {
    id: 4,
    Icon: ClockIcon,
    label: "Working Hours",
    lines: [{ text: "Mon - Sat: 9:00 AM - 6:00 PM" }],
  },
];

const ROLE_CONFIG = {
  Artiste: {
    label: "Why do you want to join us / Artiste Experience details",
    placeholder: "Share your creative background, skills, or portfolio details...",
    submitLabel: "Submit Artiste Application",
    category: "Artiste Application",
  },
  Customer: {
    label: "How can we help you? / Enquiry Details",
    placeholder: "Share your questions about artworks, orders, framing, or custom requests...",
    submitLabel: "Submit Customer Enquiry",
    category: "Customer Enquiry",
  },
  Wholesaler: {
    label: "Business Details & Wholesale Requirements",
    placeholder: "Share your business/gallery name, bulk quantity requirements, or partnership details...",
    submitLabel: "Submit Wholesaler Enquiry",
    category: "Wholesaler Enquiry",
  },
};

const initialValues = {
  enquiryType: "Artiste",
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  message: "",
};

const validate = (values) => {
  const errors = {};
  if (!values.firstName.trim()) errors.firstName = "Please enter your first name.";
  if (!values.lastName.trim()) errors.lastName = "Please enter your last name.";
  if (!values.email.trim()) errors.email = "Please enter your email address.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))
    errors.email = "Please enter a valid email address.";
  if (!values.phone.trim()) errors.phone = "Please enter your phone number.";
  if (!values.message.trim()) errors.message = "Please provide the required details.";
  return errors;
};

/* `onSubmit` is optional: pass an async function that sends the data to your API */
const ContactMain = ({ onSubmit }) => {
  const sectionRef = useRef(null);
  const [inView, setInView] = useState(false);
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | sent | failed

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
      { threshold: 0.12 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
    if (status === "sent" || status === "failed") setStatus("idle");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setStatus("sending");
    try {
      if (onSubmit) {
        await onSubmit(values);
      } else {
        const fullName = `${values.firstName.trim()} ${values.lastName.trim()}`.trim();
        const roleMeta = ROLE_CONFIG[values.enquiryType] || ROLE_CONFIG.Customer;

        const response = await fetch(ENQUIRIES_API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: fullName,
            firstName: values.firstName.trim(),
            lastName: values.lastName.trim(),
            enquiryType: values.enquiryType,
            email: values.email.trim(),
            phone: values.phone.trim(),
            category: roleMeta.category,
            subject: `${roleMeta.category} — ${fullName}`,
            message: values.message.trim(),
            source: "Website",
          }),
        });

        const data = await response.json();
        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to submit enquiry.");
        }
      }
      setValues({ ...initialValues, enquiryType: values.enquiryType });
      setStatus("sent");
    } catch (error) {
      console.error("Enquiry submission error:", error);
      setStatus("failed");
    }
  };

  return (
    <section
      ref={sectionRef}
      className={`ContactMain ${inView ? "ContactMain-visible" : ""}`}
      aria-labelledby="ContactMain-heading"
    >
      <div className="ContactMain-container">
        {/* ---------------- Heading ---------------- */}
        <header className="ContactMain-head">
          <p className="ContactMain-eyebrow">
            <span className="ContactMain-eyebrowLine" aria-hidden="true" />
            Get in touch
          </p>

          <h1 id="ContactMain-heading" className="ContactMain-title">
            <span className="ContactMain-titleMask">
              <span className="ContactMain-titleWord">Contact&nbsp;</span>
            </span>
            <span className="ContactMain-titleMask">
              <span className="ContactMain-titleWord ContactMain-titleAccent">
                Us
              </span>
            </span>
          </h1>

          <p className="ContactMain-intro">
            We&rsquo;d love to hear from you. Whether you have a question, need
            support, or want to learn more about our artwork and auctions, our
            team is here to help.
          </p>
        </header>

        {/* ---------------- Details ---------------- */}
        <ul className="ContactMain-info">
          {details.map(({ id, Icon, label, lines, action }, index) => (
            <li
              key={id}
              className="ContactMain-infoItem"
              style={{ "--delay": `${0.55 + index * 0.12}s` }}
            >
              <span className="ContactMain-infoIcon">
                <Icon />
              </span>
              <div className="ContactMain-infoBody">
                <h3 className="ContactMain-infoLabel">{label}</h3>

                <div className="ContactMain-infoLines">
                  {lines.map((line) =>
                    line.href ? (
                      <a
                        key={line.text}
                        className="ContactMain-infoValue"
                        href={line.href}
                        {...(line.external
                          ? { target: "_blank", rel: "noopener noreferrer" }
                          : {})}
                      >
                        {line.text}
                      </a>
                    ) : (
                      <p key={line.text} className="ContactMain-infoValue">
                        {line.text}
                      </p>
                    )
                  )}
                </div>

                {action && (
                  <a
                    className="ContactMain-infoAction"
                    href={action.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>{action.label}</span>
                    <ArrowIcon />
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>

        {/* ---------------- Form ---------------- */}
        <form className="ContactMain-form" onSubmit={handleSubmit} noValidate>
          {/* Role Switcher */}
          <div className="ContactMain-roleGroup" role="radiogroup" aria-label="Select enquiry type">
            {["Artiste", "Customer", "Wholesaler"].map((role) => (
              <label
                key={role}
                className={`ContactMain-roleOption ${
                  values.enquiryType === role ? "ContactMain-roleOption--active" : ""
                }`}
              >
                <input
                  type="radio"
                  name="enquiryType"
                  value={role}
                  checked={values.enquiryType === role}
                  onChange={handleChange}
                  className="ContactMain-roleRadio"
                />
                <span className="ContactMain-roleCircle" aria-hidden="true" />
                <span className="ContactMain-roleText">{role}</span>
              </label>
            ))}
          </div>

          <div className="ContactMain-row">
            <div className="ContactMain-field" style={{ "--delay": "0.7s" }}>
              <label className="ContactMain-fieldLabel" htmlFor="ContactMain-firstName">
                First Name
              </label>
              <input
                id="ContactMain-firstName"
                className={`ContactMain-input ${
                  errors.firstName ? "ContactMain-inputError" : ""
                }`}
                type="text"
                name="firstName"
                placeholder="Enter first name"
                autoComplete="given-name"
                value={values.firstName}
                onChange={handleChange}
                aria-invalid={Boolean(errors.firstName)}
              />
              {errors.firstName && (
                <span className="ContactMain-error" role="alert">
                  {errors.firstName}
                </span>
              )}
            </div>

            <div className="ContactMain-field" style={{ "--delay": "0.75s" }}>
              <label className="ContactMain-fieldLabel" htmlFor="ContactMain-lastName">
                Last Name
              </label>
              <input
                id="ContactMain-lastName"
                className={`ContactMain-input ${
                  errors.lastName ? "ContactMain-inputError" : ""
                }`}
                type="text"
                name="lastName"
                placeholder="Enter last name"
                autoComplete="family-name"
                value={values.lastName}
                onChange={handleChange}
                aria-invalid={Boolean(errors.lastName)}
              />
              {errors.lastName && (
                <span className="ContactMain-error" role="alert">
                  {errors.lastName}
                </span>
              )}
            </div>
          </div>

          <div className="ContactMain-row">
            <div className="ContactMain-field" style={{ "--delay": "0.8s" }}>
              <label className="ContactMain-fieldLabel" htmlFor="ContactMain-email">
                Email Address
              </label>
              <input
                id="ContactMain-email"
                className={`ContactMain-input ${
                  errors.email ? "ContactMain-inputError" : ""
                }`}
                type="email"
                name="email"
                placeholder="Enter email address"
                autoComplete="email"
                value={values.email}
                onChange={handleChange}
                aria-invalid={Boolean(errors.email)}
              />
              {errors.email && (
                <span className="ContactMain-error" role="alert">
                  {errors.email}
                </span>
              )}
            </div>

            <div className="ContactMain-field" style={{ "--delay": "0.85s" }}>
              <label className="ContactMain-fieldLabel" htmlFor="ContactMain-phone">
                Phone Number
              </label>
              <input
                id="ContactMain-phone"
                className={`ContactMain-input ${
                  errors.phone ? "ContactMain-inputError" : ""
                }`}
                type="tel"
                name="phone"
                placeholder="Enter phone number"
                autoComplete="tel"
                value={values.phone}
                onChange={handleChange}
                aria-invalid={Boolean(errors.phone)}
              />
              {errors.phone && (
                <span className="ContactMain-error" role="alert">
                  {errors.phone}
                </span>
              )}
            </div>
          </div>

          <div className="ContactMain-field" style={{ "--delay": "0.95s" }}>
            <label className="ContactMain-fieldLabel" htmlFor="ContactMain-message">
              {(ROLE_CONFIG[values.enquiryType] || ROLE_CONFIG.Customer).label}
            </label>
            <textarea
              id="ContactMain-message"
              className={`ContactMain-input ContactMain-textarea ${
                errors.message ? "ContactMain-inputError" : ""
              }`}
              name="message"
              placeholder={(ROLE_CONFIG[values.enquiryType] || ROLE_CONFIG.Customer).placeholder}
              rows={5}
              value={values.message}
              onChange={handleChange}
              aria-invalid={Boolean(errors.message)}
            />
            {errors.message && (
              <span className="ContactMain-error" role="alert">
                {errors.message}
              </span>
            )}
          </div>

          <div className="ContactMain-submitRow">
            <button
              className="ContactMain-submitBtn"
              type="submit"
              disabled={status === "sending"}
            >
              <span>
                {status === "sending"
                  ? "Submitting..."
                  : (ROLE_CONFIG[values.enquiryType] || ROLE_CONFIG.Customer).submitLabel}
              </span>
              {status === "sending" && (
                <span className="ContactMain-spinner" aria-hidden="true" />
              )}
            </button>
          </div>

          <p
            className={`ContactMain-status ${
              status === "sent" ? "ContactMain-statusSuccess" : ""
            } ${status === "failed" ? "ContactMain-statusFail" : ""}`}
            role="status"
            aria-live="polite"
          >
            {status === "sent" &&
              "Thank you! Our team will review your submission and contact you soon."}
            {status === "failed" &&
              "Sorry, something went wrong while submitting. Please try again."}
          </p>
        </form>

        {/* ---------------- Framed image ---------------- */}
        <aside className="ContactMain-media" aria-label="Featured artwork">
          <div className="ContactMain-wall" aria-hidden="true" />

          <div className="ContactMain-hanging">
            <div className="ContactMain-lamp" aria-hidden="true">
              <span className="ContactMain-lampArm" />
              <span className="ContactMain-lampBar" />
              <span className="ContactMain-lampLight" />
            </div>

            <figure className="ContactMain-frame">
              <div className="ContactMain-frameOuter">
                <div className="ContactMain-mat">
                  <div className="ContactMain-imageWrap">
                    <img
                      className="ContactMain-image"
                      src={contactImage}
                      alt="Framed landscape painting displayed in the Art & Culture gallery"
                      loading="lazy"
                    />
                    <span className="ContactMain-sheen" aria-hidden="true" />
                  </div>
                </div>
              </div>
              <figcaption className="ContactMain-plaque">
                Art &amp; Culture &middot; Ghaziabad
              </figcaption>
            </figure>
          </div>
        </aside>

        {/* ---------------- Map ---------------- */}
        <div className="ContactMain-map">
          <iframe
            className="ContactMain-mapFrame"
            title="Art & Culture location in Sanjay Nagar, Ghaziabad"
            src={MAP_EMBED}
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
          />
          <a
            className="ContactMain-mapLink"
            href={MAP_LINK}
            target="_blank"
            rel="noopener noreferrer"
          >
            <PinIcon />
            <span>Sanjay Nagar, Ghaziabad &middot; View larger map</span>
          </a>
        </div>
      </div>
    </section>
  );
};

export default ContactMain;