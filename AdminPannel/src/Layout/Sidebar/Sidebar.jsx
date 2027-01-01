import React, { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  FiGrid,
  FiImage,
  FiBookOpen,
  FiShoppingBag,
  FiTag,
  FiUsers,
  FiClipboard,
  FiMessageSquare,
  FiChevronDown,
  FiFeather,
  FiPlusSquare,
  FiList,
  FiFileText,
  FiX,
  FiMessageCircle,
  FiAward,
  FiLayers,
  FiTruck,
  FiInfo,
  FiBookmark,
} from "react-icons/fi";

import "./Sidebar.css";

const brandLogo =
  "https://pub-676176536d1343bc95e0e86ff7efab61.r2.dev/assets/Art_and_Culture_logo-removebg-preview.webp";

const menuItems = [
  {
    text: "Dashboard",
    path: "/dashboard",
    icon: FiGrid,
  },
  {
    text: "Art Management",
    icon: FiFeather,
    children: [
      {
        text: "Art Posting",
        path: "/art-management/art-posting",
        icon: FiPlusSquare,
      },
      {
        text: "Manage Art",
        path: "/art-management/manage-art",
        icon: FiImage,
      },
      {
        text: "Category Manage",
        path: "/art-management/category-manage",
        icon: FiList,
      },
      {
        text: "Subcategory Manage",
        path: "/art-management/subcategory-manage",
        icon: FiLayers,
      },
    ],
  },
  {
    text: "Blog",
    icon: FiBookOpen,
    children: [
      {
        text: "Blog Posting",
        path: "/blog/blog-posting",
        icon: FiFileText,
      },
      {
        text: "Blog Management",
        path: "/blog/blog-management",
        icon: FiList,
      },
      {
        text: "Blog Review",
        path: "/review-management",
        icon: FiMessageSquare,
      },
    ],
  },
  {
    text: "Gallery",
    path: "/gallery",
    icon: FiImage,
  },
  {
    text: "Training & Course",
    icon: FiAward,
    children: [
      {
        text: "Course Posting",
        path: "/training-course/posting",
        icon: FiPlusSquare,
      },
      {
        text: "Training Management",
        path: "/training-course/management",
        icon: FiList,
      },
      {
        text: "Course Enquiries",
        path: "/training-course/enquiries",
        icon: FiClipboard,
      },
    ],
  },
  {
    text: "Order",
    path: "/orders",
    icon: FiShoppingBag,
  },
  {
    text: "Shipping Management",
    path: "/shipping-management",
    icon: FiTruck,
  },
  {
    text: "Coupon",
    path: "/coupons",
    icon: FiTag,
  },
  {
    text: "User",
    path: "/users",
    icon: FiUsers,
  },
  {
    text: "Enquiry Management",
    path: "/enquiry-management",
    icon: FiClipboard,
  },
  {
    text: "Feedback",
    path: "/feedback",
    icon: FiMessageCircle,
  },
  {
    text: "About Page",
    path: "/about-management",
    icon: FiInfo,
  },
  {
    text: "Tag Line",
    path: "/tag-line",
    icon: FiBookmark,
  },
];

const Sidebar = ({
  isCollapsed = false,
  isMobileOpen = false,
  onClose,
}) => {
  const location = useLocation();

  const [openDropdowns, setOpenDropdowns] = useState({
    "Art Management": true,
    Blog: true,
    "Training & Course": true,
  });

  const handleNavClick = () => {
    if (isMobileOpen && onClose) {
      onClose();
    }
  };

  const toggleDropdown = (title) => {
    setOpenDropdowns((prev) => ({
      ...prev,
      [title]: !prev[title],
    }));
  };

  const isChildActive = (children) =>
    children?.some((child) => location.pathname === child.path);

  return (
    <aside
      className={`rp-sidebar ${
        isCollapsed ? "rp-sidebar--collapsed" : ""
      } ${isMobileOpen ? "rp-sidebar--mobile-open" : ""}`}
      aria-label="Admin sidebar navigation"
    >
      {/* Brand */}
      <div className="rp-brand">
        <div className="rp-brand__logo">
          <img
            src={brandLogo}
            alt="Art & Culture Logo"
            className="rp-brand__img"
          />
        </div>

        {(!isCollapsed || isMobileOpen) && (
          <div className="rp-brand__content">
            <h2>Art &amp; Culture</h2>
            <span className="rp-brand__subtitle">
              MANAGEMENT PANEL
            </span>
          </div>
        )}

        {isMobileOpen && (
          <button
            className="rp-close"
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <FiX size={21} />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="rp-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const hasChildren = Boolean(item.children?.length);
          const expanded = Boolean(openDropdowns[item.text]);
          const childActive = isChildActive(item.children);

          if (hasChildren) {
            return (
              <div
                className={`rp-nav__group ${
                  childActive ? "rp-nav__group--active" : ""
                }`}
                key={item.text}
              >
                <button
                  type="button"
                  className={`rp-nav__link rp-nav__dropdown ${
                    childActive ? "rp-nav__link--active" : ""
                  }`}
                  onClick={() => {
                    if (isCollapsed && !isMobileOpen) {
                      toggleDropdown(item.text);
                    } else {
                      toggleDropdown(item.text);
                    }
                  }}
                  title={
                    isCollapsed && !isMobileOpen
                      ? item.text
                      : undefined
                  }
                  aria-expanded={expanded}
                >
                  <span className="rp-nav__icon">
                    <Icon size={20} strokeWidth={1.8} />
                  </span>

                  {(!isCollapsed || isMobileOpen) && (
                    <>
                      <span className="rp-nav__details">
                        <span className="rp-nav__title">
                          {item.text}
                        </span>
                      </span>

                      <FiChevronDown
                        className={`rp-nav__chevron ${
                          expanded ? "rp-nav__chevron--open" : ""
                        }`}
                        size={17}
                      />
                    </>
                  )}
                </button>

                {expanded && (!isCollapsed || isMobileOpen) && (
                  <div className="rp-subnav">
                    {item.children.map((child) => {
                      const ChildIcon = child.icon;

                      return (
                        <NavLink
                          key={child.path}
                          to={child.path}
                          onClick={handleNavClick}
                          className={({ isActive }) =>
                            `rp-subnav__link ${
                              isActive
                                ? "rp-subnav__link--active"
                                : ""
                            }`
                          }
                        >
                          <span className="rp-subnav__icon">
                            <ChildIcon
                              size={16}
                              strokeWidth={1.8}
                            />
                          </span>

                          <span className="rp-subnav__title">
                            {child.text}
                          </span>
                        </NavLink>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={handleNavClick}
              title={
                isCollapsed && !isMobileOpen
                  ? item.text
                  : undefined
              }
              className={({ isActive }) =>
                `rp-nav__link ${
                  isActive ? "rp-nav__link--active" : ""
                }`
              }
            >
              <span className="rp-nav__icon">
                <Icon size={20} strokeWidth={1.8} />
              </span>

              {(!isCollapsed || isMobileOpen) && (
                <span className="rp-nav__details">
                  <span className="rp-nav__title">
                    {item.text}
                  </span>
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;