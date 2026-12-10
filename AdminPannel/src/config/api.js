export const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_BACKEND_URL ||
  "http://localhost:5000";

export const ARTS_API_URL = `${API_BASE_URL}/api/arts`;
export const CATEGORIES_API_URL = `${API_BASE_URL}/api/categories`;
export const SUBCATEGORIES_API_URL = `${API_BASE_URL}/api/subcategories`;
export const COUPONS_API_URL = `${API_BASE_URL}/api/coupons`;
export const SHIPPING_API_URL = `${API_BASE_URL}/api/shipping`;
export const GALLERY_API_URL = `${API_BASE_URL}/api/gallery`;
export const BLOGS_API_URL = `${API_BASE_URL}/api/blogs`;
export const AUTH_API_URL = `${API_BASE_URL}/api/auth`;
export const ADMIN_AUTH_API_URL = `${API_BASE_URL}/api/admin/auth`;
export const ADMIN_API_URL = `${API_BASE_URL}/api/admin`;
export const USERS_API_URL = `${API_BASE_URL}/api/users`;
export const ORDERS_API_URL = `${API_BASE_URL}/api/orders`;
export const ENQUIRIES_API_URL = `${API_BASE_URL}/api/enquiries`;
export const BLOG_COMMENTS_API_URL = `${API_BASE_URL}/api/blog-comments`;
export const REVIEWS_API_URL = `${API_BASE_URL}/api/blog-comments`;
export const FEEDBACK_API_URL = `${API_BASE_URL}/api/feedback`;
export const TRAINING_COURSES_API_URL = `${API_BASE_URL}/api/training-courses`;
export const COURSE_ENQUIRIES_API_URL = `${API_BASE_URL}/api/course-enquiries`;
export const ABOUT_PAGE_API_URL = `${API_BASE_URL}/api/about-page`;
export const TAGLINES_API_URL = `${API_BASE_URL}/api/taglines`;

export const formatImageUrl = (img) => {
  if (!img) return "";
  if (typeof img === "object") {
    img = img.url || img.preview || img.dataUrl || "";
  }
  if (!img || typeof img !== "string") return "";
  if (img.startsWith("http://") || img.startsWith("https://") || img.startsWith("data:")) {
    return img;
  }
  return `${API_BASE_URL}${img.startsWith("/") ? "" : "/"}${img}`;
};

export default API_BASE_URL;

