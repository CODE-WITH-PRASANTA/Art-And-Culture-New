
import React, { useState, useEffect } from "react";
import "./Preloader.css";

const LOGO_URL =
  "https://pub-676176536d1343bc95e0e86ff7efab61.r2.dev/assets/Art_and_Culture_logo-removebg-preview.webp";

const Preloader = () => {
  const [loading, setLoading] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFadeOut(true);

      const removeTimer = setTimeout(() => {
        setLoading(false);
      }, 600);

      return () => clearTimeout(removeTimer);
    }, 1300);

    return () => clearTimeout(timer);
  }, []);

  if (!loading) return null;

  return (
    <div
      className={`luxury-preloader ${fadeOut ? "preloader-exit" : ""}`}
      aria-label="Art & Culture"
      role="status"
    >
      <div className="preloader-backdrop-glow" />

      <div className="preloader-emblem-container">
        {/* Subtle Luxury Gold Orbit Rings */}
        <div className="preloader-orbit-ring outer" />
        <div className="preloader-orbit-ring inner" />

        {/* Brand Golden Logo */}
        <div className="preloader-logo-frame">
          <img
            src={LOGO_URL}
            alt="Art & Culture"
            className="preloader-luxury-logo"
          />
        </div>
      </div>
    </div>
  );
};

export default Preloader;
