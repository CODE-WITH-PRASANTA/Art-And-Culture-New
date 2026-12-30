import React, { useState, useEffect, useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaTag, FaCheck, FaCopy, FaArrowRight, FaBookmark } from "react-icons/fa";
const API_BASE_URL = (import.meta.env.VITE_API_URL || import.meta.env.VITE_BACKEND_URL || "").replace(/\/+$/, "");
const COUPONS_API_URL = `${API_BASE_URL}/api/coupons`;
const TAGLINES_API_URL = `${API_BASE_URL}/api/taglines`;
import "./DiscountMarquee.css";

const DiscountMarquee = () => {
  const location = useLocation();
  const isShopPage = location.pathname.toLowerCase().startsWith("/shop");

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const fetchMarqueeData = async () => {
      try {
        setLoading(true);

        if (isShopPage) {
          // Shop page: Show active Offers / Coupons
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
                link: "",
              };
            });

            setItems(dynamicOffers);
          } else if (isMounted) {
            setItems([]);
          }
        } else {
          // All other pages: Show active Tag Lines
          const res = await fetch(`${TAGLINES_API_URL}?isActive=true`);
          const data = await res.json();

          if (isMounted && data.success && Array.isArray(data.data)) {
            const activeTags = data.data
              .filter((t) => t.isActive !== false && t.text)
              .map((t) => ({
                id: t._id || t.id,
                code: null,
                highlight: null,
                text: t.text,
                link: t.link || "",
              }));
            setItems(activeTags);
          } else if (isMounted) {
            setItems([]);
          }
        }
      } catch (err) {
        console.error("Failed to fetch marquee items:", err);
        if (isMounted) setItems([]);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchMarqueeData();

    return () => {
      isMounted = false;
    };
  }, [isShopPage]);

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

  // Build track items: duplicate for seamless loop on Shop Offers; show each Tag Line once without odd repetition
  const trackItems = useMemo(() => {
    if (items.length === 0) return [];
    if (!isShopPage) {
      return items;
    }
    let list = [...items];
    while (list.length < 8) {
      list = [...list, ...items];
    }
    return [...list, ...list];
  }, [items, isShopPage]);

  if (!loading && items.length === 0) {
    return null;
  }

  return (
    <div
      className="DiscountMarquee"
      aria-label={isShopPage ? "Exclusive Offers and Discounts" : "Art & Culture Tag Lines"}
    >
      {/* Static Left Badge */}
      <div className="DiscountMarquee-badge">
        {isShopPage ? (
          <FaTag className="DiscountMarquee-badge-icon" />
        ) : (
          <FaBookmark className="DiscountMarquee-badge-icon" />
        )}
        <span className="DiscountMarquee-badge-text">
          {isShopPage ? "OFFERS" : "TAG LINE"}
        </span>
      </div>

      {/* Marquee Ticker Track */}
      <div className="DiscountMarquee-viewport">
        <div
          className={`DiscountMarquee-track ${
            !isShopPage ? "DiscountMarquee-track--tagline" : ""
          }`}
        >
          {trackItems.map((item, index) => (
            <div
              className="DiscountMarquee-item"
              key={`${item.id || "item"}-${index}`}
            >
              {(isShopPage || index > 0) && (
                <span className="DiscountMarquee-spark">✦</span>
              )}

              {item.highlight && (
                <span className="DiscountMarquee-highlight">{item.highlight}</span>
              )}

              {item.link ? (
                <Link
                  to={item.link}
                  className="DiscountMarquee-desc"
                  style={{ textDecoration: "none" }}
                >
                  {item.text}
                </Link>
              ) : (
                <span className="DiscountMarquee-desc">{item.text}</span>
              )}

              {isShopPage && item.code && (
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
        to={isShopPage ? "/coupons" : "/shop"}
        className="DiscountMarquee-cta"
        title={isShopPage ? "View all discount coupons" : "Explore Shop"}
      >
        <span>{isShopPage ? "View All" : "Explore Shop"}</span>
        <FaArrowRight className="DiscountMarquee-cta-arrow" />
      </Link>
    </div>
  );
};

export default DiscountMarquee;
