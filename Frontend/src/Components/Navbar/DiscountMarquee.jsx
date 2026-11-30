import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { FaTag, FaCheck, FaCopy, FaArrowRight } from "react-icons/fa";
import { COUPONS_API_URL } from "../../config/api";
import "./DiscountMarquee.css";

const DiscountMarquee = () => {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const fetchActiveCoupons = async () => {
      try {
        setLoading(true);
        const res = await fetch(COUPONS_API_URL);
        const data = await res.json();

        if (isMounted && data.success && Array.isArray(data.data)) {
          const now = Date.now();
          const activeCoupons = data.data.filter((c) => {
            if (c.disabled) return false;
            if (c.end) {
              const endDate = new Date(c.end).setHours(23, 59, 59, 999);
              if (endDate < now) return false;
            }
            return true;
          });

          const dynamicOffers = activeCoupons.map((c) => {
            const discountText =
              c.type === "Percentage (%)"
                ? `${c.value}% OFF`
                : `Flat ₹${Number(c.value).toLocaleString("en-IN")} OFF`;

            const minText =
              c.minimum > 0
                ? ` (Min ₹${Number(c.minimum).toLocaleString("en-IN")})`
                : "";

            const descText = c.description ? ` • ${c.description}` : "";

            return {
              id: c._id || c.code,
              code: c.code,
              highlight: discountText,
              text: `${discountText}${minText}${descText}`.trim(),
            };
          });

          setOffers(dynamicOffers);
        } else if (isMounted) {
          setOffers([]);
        }
      } catch (err) {
        console.error("Failed to fetch coupons for marquee:", err);
        if (isMounted) setOffers([]);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchActiveCoupons();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleCopy = (code, e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!code) return;

    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(code).then(() => {
        setCopiedCode(code);
        setTimeout(() => setCopiedCode(null), 2200);
      });
    } else {
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 2200);
    }
  };

  // Build a seamless infinite loop track with repeated items
  const trackItems = useMemo(() => {
    if (offers.length === 0) return [];
    let list = [...offers];
    while (list.length < 8) {
      list = [...list, ...offers];
    }
    return [...list, ...list];
  }, [offers]);

  if (!loading && offers.length === 0) {
    return null;
  }

  return (
    <div className="DiscountMarquee" aria-label="Exclusive Offers and Discounts">
      {/* Static Left Badge */}
      <div className="DiscountMarquee-badge">
        <FaTag className="DiscountMarquee-badge-icon" />
        <span className="DiscountMarquee-badge-text">OFFERS</span>
      </div>

      {/* Marquee Ticker Track */}
      <div className="DiscountMarquee-viewport">
        <div className="DiscountMarquee-track">
          {trackItems.map((item, index) => (
            <div
              className="DiscountMarquee-item"
              key={`${item.code || "offer"}-${index}`}
            >
              <span className="DiscountMarquee-spark">✦</span>

              {item.highlight && (
                <span className="DiscountMarquee-highlight">{item.highlight}</span>
              )}

              <span className="DiscountMarquee-desc">{item.text}</span>

              {item.code && (
                <button
                  type="button"
                  className={`DiscountMarquee-code-btn ${
                    copiedCode === item.code
                      ? "DiscountMarquee-code-btn--copied"
                      : ""
                  }`}
                  onClick={(e) => handleCopy(item.code, e)}
                  title="Click to copy coupon code"
                >
                  <span className="DiscountMarquee-code-label">CODE:</span>
                  <strong className="DiscountMarquee-code-val">{item.code}</strong>
                  {copiedCode === item.code ? (
                    <span className="DiscountMarquee-copy-status">
                      <FaCheck className="DiscountMarquee-copy-icon" /> Copied!
                    </span>
                  ) : (
                    <FaCopy className="DiscountMarquee-copy-icon" />
                  )}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Static Right CTA Link */}
      <Link
        to="/coupons"
        className="DiscountMarquee-cta"
        title="View all discount coupons"
      >
        <span>View All</span>
        <FaArrowRight className="DiscountMarquee-cta-arrow" />
      </Link>
    </div>
  );
};

export default DiscountMarquee;
