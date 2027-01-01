const formatImageUrl = (image) => {
  if (!image) return "";

  if (typeof image === "object") {
    image = image.url || image.secure_url || image.src || "";
  }

  if (typeof image !== "string") return "";

  const value = image.trim();

  if (!value) return "";

  if (/^(https?:\/\/|data:|blob:)/i.test(value)) {
    return value;
  }

  return value;
};

export default formatImageUrl;
export { formatImageUrl };