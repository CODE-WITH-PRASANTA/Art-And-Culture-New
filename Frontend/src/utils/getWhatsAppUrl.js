const getWhatsAppUrl = (phone, message = "") => {
  const number = String(phone || "").replace(/\D/g, "");

  if (!number) return "https://wa.me/";

  const text = encodeURIComponent(message);

  return `https://wa.me/${number}${text ? `?text=${text}` : ""}`;
};

export default getWhatsAppUrl;