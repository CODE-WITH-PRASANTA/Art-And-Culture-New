import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import {
  FaFacebookF,
  FaInstagram,
  FaYoutube,
  FaCcVisa,
  FaCcMastercard,
  FaCcAmex,
  FaCcDiscover,
} from "react-icons/fa6";
import { FaWhatsapp } from "react-icons/fa";

import "./Footer.css";

const logo =
  "https://pub-676176536d1343bc95e0e86ff7efab61.r2.dev/assets/Art%20and%20Culture%20logo.webp";

const BRAND_NAME = "The Art & Culture Hub";
const BRAND_TAGLINE = "Don’t hold it - Live it - Spread it.";

const menuLinks = [
  { title: "Home", path: "/" },
  { title: "About Us", path: "/about-us" },
  { title: "Shop", path: "/shop" },
  { title: "Training & Course", path: "/training-and-course" },
  { title: "Contact", path: "/contact" },
];

const resourceLinks = [
  { title: "Blog", path: "/blog" },
  { title: "Gallery", path: "/gallery" },
  { title: "FAQs", path: "/faq" },
  { title: "Support Center", path: "/contact" },
];

const socialLinks = [
  {
    title: "Facebook",
    path: "https://www.facebook.com/profile.php?id=61583903331260&rdid=3jpywfKXGa9FByto&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F19fpzCPwLG%2F#",
    icon: <FaFacebookF />,
  },
  {
    title: "WhatsApp",
    path: "https://wa.me/917302577395",
    icon: <FaWhatsapp />,
  },
  {
    title: "Instagram",
    path: "https://www.instagram.com/theartandculturehub?stkn=bjRzemdzN3hmcnJu",
    icon: <FaInstagram />,
  },
  {
    title: "YouTube",
    path: "https://www.youtube.com/@artandculturehub-v4o",
    icon: <FaYoutube />,
  },
];

const paymentIcons = [
  {
    name: "Visa",
    icon: <FaCcVisa />,
    className: "Footer-payment-visa",
  },
  {
    name: "Mastercard",
    icon: <FaCcMastercard />,
    className: "Footer-payment-mastercard",
  },
  {
    name: "American Express",
    icon: <FaCcAmex />,
    className: "Footer-payment-amex",
  },
  {
    name: "Discover",
    icon: <FaCcDiscover />,
    className: "Footer-payment-discover",
  },
];

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const footerRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = footerRef.current;

    if (!node || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  const reveal = (delay) => ({
    "--delay": `${delay}ms`,
  });

  return (
    <footer
      ref={footerRef}
      className={`Footer ${visible ? "Footer--visible" : ""}`}
    >
      <div className="Footer-container">
        {/* Main Footer */}
        <div className="Footer-main">
          {/* Brand Section */}
          <div
            className="Footer-brand Footer-reveal"
            style={reveal(0)}
          >
            <Link
              to="/"
              className="Footer-logo"
              aria-label={`${BRAND_NAME} home`}
            >
              <span className="Footer-logo-emblem">
                <span className="Footer-logo-ring Footer-logo-ring--outer" />
                <span className="Footer-logo-ring Footer-logo-ring--inner" />
                <span className="Footer-logo-circle">
                  <img
                    src={logo}
                    alt={`${BRAND_NAME} logo`}
                  />
                </span>
              </span>

              <span className="Footer-logo-text">
                <strong>{BRAND_NAME}</strong>
                <small>{BRAND_TAGLINE}</small>
              </span>
            </Link>

            <p className="Footer-description">
              Discover a world of creativity through original
              artworks, inspiring artists, and carefully curated
              collections. Explore unique pieces and bring the
              beauty of art into your everyday life.
            </p>

            <div className="Footer-follow">
              <span className="Footer-follow-label">
                Follow Us
              </span>

              <div className="Footer-socials">
                {socialLinks.map((social) => (
                  <a
                    key={social.title}
                    href={social.path}
                    className="Footer-social-link"
                    aria-label={social.title}
                    title={social.title}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="Footer-social-icon">
                      {social.icon}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Menu Section */}
          <div
            className="Footer-column Footer-menu-column Footer-reveal"
            style={reveal(120)}
          >
            <h3 className="Footer-heading">Quick Links</h3>

            <ul className="Footer-links">
              {menuLinks.map((link) => (
                <li key={link.title}>
                  <Link to={link.path} className="Footer-link">
                    {link.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources Section */}
          <div
            className="Footer-column Footer-resources-column Footer-reveal"
            style={reveal(220)}
          >
            <h3 className="Footer-heading">Resources</h3>

            <ul className="Footer-links">
              {resourceLinks.map((link) => (
                <li key={link.title}>
                  <Link to={link.path} className="Footer-link">
                    {link.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Payment Section */}
          <div
            className="Footer-payment-section Footer-reveal"
            style={reveal(320)}
          >
            <span className="Footer-eyebrow">
              Safe & Secure Shopping
            </span>

            <h3 className="Footer-payment-title">
              Shop With Confidence
            </h3>

            <p className="Footer-payment-description">
              Your shopping experience matters to us.
              Enjoy a smooth and secure checkout experience.
            </p>

            <div className="Footer-payment">
              <h4 className="Footer-payment-heading">
                Accepted Payment Methods
              </h4>

              <div
                className="Footer-payment-logos"
                aria-label="Accepted payment networks"
              >
                {paymentIcons.map((payment) => (
                  <span
                    key={payment.name}
                    className={`Footer-payment-tile ${payment.className}`}
                    title={payment.name}
                  >
                    {payment.icon}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Footer */}
        <div
          className="Footer-bottom Footer-reveal"
          style={reveal(420)}
        >
          <p className="Footer-copyright">
            <span>
              © {currentYear} <strong>{BRAND_NAME}</strong>.
              All Rights Reserved.
            </span>

            <span
              className="Footer-copyright-divider"
              aria-hidden="true"
            >
              |
            </span>

            <span>
              Developed by{" "}
              <a
                href="https://prwebstock.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="Footer-developer"
              >
                PR WEBSTOCK
              </a>
            </span>
          </p>

          <nav
            className="Footer-legal-links"
            aria-label="Legal"
          >
            <Link to="/contact" className="Footer-legal-link">
              Support Center
            </Link>

            <Link
              to="/terms-and-conditions"
              className="Footer-legal-link"
            >
              Terms & Conditions
            </Link>

            <Link
              to="/privacy-policy"
              className="Footer-legal-link"
            >
              Privacy Policy
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
};

export default Footer;