import React from "react";
import {
  FaBrush,
  FaPalette,
  FaUsers,
  FaHome,
  FaGift,
  FaInfoCircle,
} from "react-icons/fa";

import "./SpecialUs.css";
import specialUsImage from "../../assets/home2-feature-img.webp";

const SpecialUs = () => {
  const features = [
    {
      id: 1,
      title: "New Surface Exploration",
      description:
        "Introduces children and beginners to painting on a different surface.",
      icon: FaBrush,
    },
    {
      id: 2,
      title: "Focus & Colour Mastery",
      description:
        "Encourages attention to detail, colour coordination, and patience.",
      icon: FaPalette,
    },
    {
      id: 3,
      title: "Shared Creative Moments",
      description:
        "Offers an enjoyable activity for families, birthdays, and creative gatherings.",
      icon: FaUsers,
    },
    {
      id: 4,
      title: "Personalized Home Décor",
      description:
        "Helps transform selected ceramic items into personalized decorative pieces.",
      icon: FaHome,
    },
    {
      id: 5,
      title: "Memorable Handmade Gifts",
      description:
        "Can make handmade gifts more memorable and meaningful.",
      icon: FaGift,
    },
  ];

  return (
    <section className="SpecialUs" aria-labelledby="SpecialUs-title">
      <div className="SpecialUs-container">
        {/* Left: Overlapping Artwork */}
        <div className="SpecialUs-visual">
          <img
            src={specialUsImage}
            alt="Hand-painted DIY ceramic keepsakes and colorful craft items"
            className="SpecialUs-image"
            loading="lazy"
          />
        </div>

        {/* Right: Heading, Features, and Safety Note */}
        <div className="SpecialUs-content">
          <div className="SpecialUs-heading">
            <h2 className="SpecialUs-title" id="SpecialUs-title">
              DIY Ceramic Painting Kits
            </h2>

            <p className="SpecialUs-subtitle">
              Our <strong>DIY Ceramic Painting Kits</strong> bring the joy of
              painting to ceramic surfaces, allowing creators to add their own
              colours, patterns, and personal touches to selected ceramic items.
            </p>

            <p className="SpecialUs-subtext">
              Whether creating a decorative keepsake, a colourful gift, or a
              personalized piece for the home, ceramic painting offers a
              wonderful way to combine creativity with everyday objects.
            </p>
          </div>

          <div className="SpecialUs-divider" />

          <h3 className="SpecialUs-grid-label">What makes it special:</h3>

          <div className="SpecialUs-features">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <article
                  className="SpecialUs-feature"
                  key={feature.id}
                >
                  <div className="SpecialUs-feature-heading">
                    <span
                      className="SpecialUs-icon"
                      aria-hidden="true"
                    >
                      <Icon />
                    </span>

                    <h4 className="SpecialUs-feature-title">
                      {feature.title}
                    </h4>
                  </div>

                  <p className="SpecialUs-feature-description">
                    {feature.description}
                  </p>
                </article>
              );
            })}
          </div>

          <div className="SpecialUs-note" role="note">
            <span className="SpecialUs-note-icon" aria-hidden="true">
              <FaInfoCircle />
            </span>
            <p className="SpecialUs-note-text">
              Each kit should clearly explain the recommended paints, surface
              preparation, drying time, and whether the finished item is
              decorative or suitable for food contact. Food safety and
              dishwasher resistance should only be claimed when confirmed for
              the specific materials and process.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SpecialUs;