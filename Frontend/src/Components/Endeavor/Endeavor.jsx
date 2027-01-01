import React from "react";
import { Link } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa";

import "./Endeavor.css";

const endeavorImage =
  "https://pub-676176536d1343bc95e0e86ff7efab61.r2.dev/assets/WhatsApp%20Image%202026-11-18%20at%203.51.48%20PM.webp";
const endeavorBanner =
  "https://pub-676176536d1343bc95e0e86ff7efab61.r2.dev/assets/frame.webp";

const Endeavor = () => {
  const specialPoints = [
    "Encourages imagination and independent creativity.",
    "Helps children explore colours, shapes, and simple design concepts.",
    "Offers a screen-free activity for home, holidays, and playdates.",
    "Makes thoughtful handmade gifts and personalized decorations.",
    "Can be adapted to different age groups and levels of experience.",
  ];

  return (
    <section className="Endeavor" aria-labelledby="Endeavor-title">
      <div className="Endeavor-container">
        {/* Top banner */}
        <div className="Endeavor-banner">
          <img
            src={endeavorBanner}
            alt="Colorful handcrafted MDF DIY art and craft shapes"
            className="Endeavor-banner-image"
          />

          <div className="Endeavor-banner-overlay" />

          <h2 className="Endeavor-banner-title" id="Endeavor-title">
            MDF DIY Craft Kits
          </h2>
        </div>

        {/* Main content section */}
        <div className="Endeavor-content">
          {/* Overlapping portrait */}
          <div className="Endeavor-visual">
            <div className="Endeavor-image-wrapper">
              <img
                src={endeavorImage}
                alt="Hand-painted MDF wooden craft project created by a child"
                className="Endeavor-image"
                loading="lazy"
              />
            </div>
          </div>

          {/* Kit details */}
          <div className="Endeavor-details">
            <p className="Endeavor-intro">
              Our <strong>MDF DIY Kits</strong> introduce children to
              the exciting world of hands-on creativity using MDF
              (medium-density fibreboard) shapes and craft pieces.
            </p>

            <p className="Endeavor-subintro">
              These kits can feature animals, nature-inspired designs,
              decorative objects, nameplates, room décor, festive
              shapes, and other creative projects. Depending on the
              kit, children can colour, paint, decorate, and
              personalize their creations.
            </p>

            <h3 className="Endeavor-list-heading">
              What makes it special:
            </h3>

            <ul className="Endeavor-list">
              {specialPoints.map((point) => (
                <li className="Endeavor-list-item" key={point}>
                  <span className="Endeavor-arrow" aria-hidden="true">
                    <FaArrowRight />
                  </span>

                  <span className="Endeavor-list-text">{point}</span>
                </li>
              ))}
            </ul>

            <p className="Endeavor-description">
              Our aim is to make every MDF kit an enjoyable experience
              where children can transform a simple wooden shape into
              something that reflects their own personality.
            </p>

            <Link to="/about-us" className="Endeavor-button">
              Explore MDF Kits
              <FaArrowRight />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Endeavor;