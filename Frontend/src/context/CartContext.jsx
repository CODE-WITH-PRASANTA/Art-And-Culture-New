import React, { createContext, useContext, useEffect, useState } from "react";
const API_BASE_URL = (import.meta.env.VITE_API_URL || import.meta.env.VITE_BACKEND_URL || "").replace(/\/+$/, "");
const R2_PUBLIC_URL = (import.meta.env.VITE_R2_PUBLIC_URL || "").replace(/\/+$/, "");
const COUPONS_API_URL = `${API_BASE_URL}/api/coupons`;
const SHIPPING_API_URL = `${API_BASE_URL}/api/shipping`;
const formatImageUrl = (img) => {
  if (!img) return "";
  if (typeof img === "object") img = img.url || img.preview || img.dataUrl || "";
  if (!img || typeof img !== "string") return "";
  const cleanPath = img.replace(/\\/g, "/").trim();
  const baseOrigin = R2_PUBLIC_URL || API_BASE_URL;
  const localhostUploadsMatch = cleanPath.match(/^https?:\/\/localhost:\d+(\/uploads\/.+)$/i);
  if (localhostUploadsMatch && localhostUploadsMatch[1]) return `${baseOrigin}${localhostUploadsMatch[1]}`;
  if (cleanPath.startsWith("http://") || cleanPath.startsWith("https://") || cleanPath.startsWith("data:") || cleanPath.startsWith("blob:")) return cleanPath;
  return `${baseOrigin}${cleanPath.startsWith("/") ? "" : "/"}${cleanPath}`;
};
import { useAuth } from "./AuthContext";

const getUserCartKey = (user) => {
  if (user && user.email) {
    return `art_culture_cart_${user.email.toLowerCase().trim()}`;
  }
  return "art_culture_cart_guest";
};

export const getBulkDiscountPercent = (bulkDiscounts, quantity) => {
  if (!Array.isArray(bulkDiscounts) || bulkDiscounts.length === 0) return 0;
  const qty = Number(quantity) || 1;
  const match = bulkDiscounts.find(
    (t) =>
      qty >= Number(t.minQty) &&
      (t.maxQty === null || t.maxQty === undefined || t.maxQty === "" || qty <= Number(t.maxQty))
  );
  return match ? Number(match.discountPercent) || 0 : 0;
};

const applyBulkPricing = (item, nextQty) => {
  const unitPrice = Number(item.unitPrice !== undefined ? item.unitPrice : item.price) || 0;
  const bulkPct = getBulkDiscountPercent(item.bulkDiscounts, nextQty);
  const effectivePrice =
    bulkPct > 0 ? Math.round(unitPrice * (1 - bulkPct / 100)) : unitPrice;
  return {
    ...item,
    quantity: nextQty,
    unitPrice,
    bulkDiscountPercent: bulkPct,
    price: effectivePrice,
  };
};

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { user, syncCartToBackend } = useAuth();
  const storageKey = getUserCartKey(user);

  const [cart, setCart] = useState(() => {
    try {
      const storedUser = localStorage.getItem("art_culture_user");
      let activeKey = "art_culture_cart_guest";
      if (storedUser) {
        const u = JSON.parse(storedUser);
        if (u?.email) activeKey = `art_culture_cart_${u.email.toLowerCase().trim()}`;
      }
      const stored =
        localStorage.getItem(activeKey) ||
        localStorage.getItem("art_culture_cart_items");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [shippingConfig, setShippingConfig] = useState(null);

  useEffect(() => {
    let isMounted = true;
    fetch(SHIPPING_API_URL)
      .then((r) => r.json())
      .then((json) => {
        if (isMounted && json.success && json.data) {
          setShippingConfig(json.data);
        }
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  const [appliedCoupon, setAppliedCoupon] = useState(() => {
    try {
      const stored = localStorage.getItem("art_culture_applied_coupon");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  // Persist coupon to localStorage
  useEffect(() => {
    try {
      if (appliedCoupon) {
        localStorage.setItem(
          "art_culture_applied_coupon",
          JSON.stringify(appliedCoupon)
        );
      } else {
        localStorage.removeItem("art_culture_applied_coupon");
      }
    } catch (e) {}
  }, [appliedCoupon]);

  // Track user login/logout & restore user cart
  useEffect(() => {
    try {
      if (user && user.email) {
        const userKey = `art_culture_cart_${user.email.toLowerCase().trim()}`;
        const stored = localStorage.getItem(userKey);
        let items = stored ? JSON.parse(stored) : null;

        // Only restore from backend user.cart if local storage has no entry yet (null),
        // so explicitly clearing/emptying the cart stays empty across refreshes.
        if (
          stored === null &&
          Array.isArray(user.cart) &&
          user.cart.length > 0
        ) {
          items = user.cart;
        }

        // If guest added items before logging in, merge them in
        const guestStored =
          localStorage.getItem("art_culture_cart_guest") ||
          localStorage.getItem("art_culture_cart_items");
        if (guestStored) {
          try {
            const guestItems = JSON.parse(guestStored);
            if (Array.isArray(guestItems) && guestItems.length > 0) {
              const merged = [...(items || [])];
              guestItems.forEach((g) => {
                const idx = merged.findIndex(
                  (m) => String(m.id || m._id) === String(g.id || g._id)
                );
                if (idx > -1) {
                  merged[idx].quantity += g.quantity;
                } else {
                  merged.unshift(g);
                }
              });
              items = merged;
              localStorage.removeItem("art_culture_cart_guest");
              localStorage.removeItem("art_culture_cart_items");
            }
          } catch {}
        }

        const finalItems = items || [];
        setCart(finalItems);
        localStorage.setItem(userKey, JSON.stringify(finalItems));
      } else {
        // Logged out: show empty/guest cart
        const guestStored = localStorage.getItem("art_culture_cart_guest");
        setCart(guestStored ? JSON.parse(guestStored) : []);
      }
    } catch (err) {
      console.warn("Cart auth hydration error:", err);
    }
  }, [user?.email]);

  // Persist to user storage and backend
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(cart));
      if (user && user.email && typeof syncCartToBackend === "function") {
        syncCartToBackend(cart);
      }
    } catch (e) {
      console.error("Failed to persist cart to localStorage:", e);
    }
  }, [cart, storageKey]);

  // Sync across tabs & handle logout
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === storageKey) {
        try {
          setCart(e.newValue ? JSON.parse(e.newValue) : []);
        } catch {
          setCart([]);
        }
      }
    };

    const handleClearCart = () => {
      setCart([]);
      try {
        localStorage.removeItem("art_culture_cart_guest");
        localStorage.removeItem("art_culture_cart_items");
      } catch (e) {}
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("art_culture:cart_clear", handleClearCart);
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("art_culture:cart_clear", handleClearCart);
    };
  }, [storageKey]);

  const normalizeItem = (item, quantity = 1) => {
    const rawId = String(item.id || item._id || "");
    const baseArtId = String(item.artId || (rawId.includes("__") ? rawId.split("__")[0] : rawId));
    const sizeLabel = String(item.sizeLabel || item.selectedSize || "").trim();
    const itemId = sizeLabel && !rawId.includes("__") ? `${baseArtId}__${sizeLabel}` : rawId;
    const title = item.title || item.name || "Untitled Artwork";
    const artist = item.artist || item.artistName || "Art & Culture Collection";
    const unitPrice = Number(item.unitPrice !== undefined ? item.unitPrice : item.price) || 0;
    const bulkDiscounts = Array.isArray(item.bulkDiscounts) ? item.bulkDiscounts : [];
    const qty = Math.max(1, Number(quantity) || 1);
    const bulkDiscountPercent = getBulkDiscountPercent(bulkDiscounts, qty);
    const price =
      bulkDiscountPercent > 0
        ? Math.round(unitPrice * (1 - bulkDiscountPercent / 100))
        : unitPrice;

    let image = item.image;
    if (!image && Array.isArray(item.photos) && item.photos.length > 0) {
      image = item.photos[0]?.url || item.photos[0]?.dataUrl || "";
    }
    if (!image && Array.isArray(item.images) && item.images.length > 0) {
      image = item.images[0] || "";
    }
    image = formatImageUrl(image) || "";

    const tags = Array.isArray(item.tags) && item.tags.length > 0
      ? item.tags
      : Array.isArray(item.category) && item.category.length > 0
      ? item.category
      : typeof item.category === "string"
      ? [item.category]
      : ["Artwork"];

    const inStock =
      item.stockQuantity !== undefined
        ? Number(item.stockQuantity) > 0
        : item.inStock !== undefined
        ? Boolean(item.inStock)
        : item.stock !== undefined
        ? Boolean(item.stock)
        : true;

    return {
      id: itemId,
      _id: item._id || baseArtId,
      artId: baseArtId,
      sizeLabel,
      name: sizeLabel ? `${title} (${sizeLabel})` : title,
      title,
      artist,
      unitPrice,
      price,
      bulkDiscounts,
      bulkDiscountPercent,
      originalPrice: Number(item.originalPrice || unitPrice) || unitPrice,
      image,
      quantity: qty,
      selected: item.selected !== undefined ? Boolean(item.selected) : true,
      inStock,
      tags,
      slug: item.slug || "",
      artNo: item.artNo || "",
    };
  };

  const isInCart = (id) => {
    if (!id) return false;
    const strId = String(id);
    return cart.some(
      (item) => String(item.id) === strId || (item._id && String(item._id) === strId)
    );
  };

  const getItemQuantity = (id) => {
    if (!id) return 0;
    const strId = String(id);
    const found = cart.find(
      (item) => String(item.id) === strId || (item._id && String(item._id) === strId)
    );
    return found ? found.quantity : 0;
  };

  const addToCart = (item, quantity = 1) => {
    if (!item) return;
    const normalized = normalizeItem(item, quantity);
    if (!normalized.id) return;

    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (p) =>
          String(p.id) === normalized.id ||
          (p._id && String(p._id) === normalized.id)
      );

      if (existingIndex > -1) {
        const updated = [...prev];
        const existing = updated[existingIndex];
        const mergedQty = existing.quantity + normalized.quantity;
        updated[existingIndex] = {
          ...applyBulkPricing(
            {
              ...existing,
              bulkDiscounts: normalized.bulkDiscounts.length ? normalized.bulkDiscounts : existing.bulkDiscounts,
              unitPrice: normalized.unitPrice || existing.unitPrice || existing.price,
            },
            mergedQty
          ),
          selected: true,
        };
        return updated;
      }

      return [normalized, ...prev];
    });

    return normalized;
  };

  const removeFromCart = (id) => {
    if (!id) return;
    const strId = String(id);
    setCart((prev) =>
      prev.filter(
        (item) => String(item.id) !== strId && (!item._id || String(item._id) !== strId)
      )
    );
  };

  const updateQuantity = (id, newQuantity) => {
    if (!id) return;
    const strId = String(id);
    const qty = Math.max(1, Number(newQuantity) || 1);

    setCart((prev) =>
      prev.map((item) =>
        String(item.id) === strId || (item._id && String(item._id) === strId)
          ? applyBulkPricing(item, qty)
          : item
      )
    );
  };

  const changeQuantity = (id, delta) => {
    if (!id) return;
    const strId = String(id);

    setCart((prev) =>
      prev.map((item) => {
        if (String(item.id) === strId || (item._id && String(item._id) === strId)) {
          const nextQty = Math.max(1, item.quantity + delta);
          return applyBulkPricing(item, nextQty);
        }
        return item;
      })
    );
  };

  const toggleSelection = (id) => {
    if (!id) return;
    const strId = String(id);

    setCart((prev) =>
      prev.map((item) =>
        String(item.id) === strId || (item._id && String(item._id) === strId)
          ? { ...item, selected: !item.selected }
          : item
      )
    );
  };

  const toggleSelectAll = (selectState) => {
    setCart((prev) =>
      prev.map((item) => ({
        ...item,
        selected: typeof selectState === "boolean" ? selectState : !prev.every((i) => i.selected),
      }))
    );
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
    try {
      localStorage.removeItem(storageKey);
      localStorage.removeItem("art_culture_applied_coupon");
      if (user && user.email && typeof syncCartToBackend === "function") {
        syncCartToBackend([]);
      }
    } catch (e) {}
  };

  // Cart item count (total units in cart)
  const cartCount = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);

  // Selected items
  const selectedItems = cart.filter((item) => item.selected);

  // Financial calculations
  const subtotal = selectedItems.reduce(
    (sum, item) => sum + item.price * (item.quantity || 1),
    0
  );

  // Calculate coupon discount based on active subtotal
  let discount = 0;
  let couponWarning = "";
  if (appliedCoupon && subtotal > 0) {
    if (appliedCoupon.minimum && subtotal < appliedCoupon.minimum) {
      const shortfall = Number(appliedCoupon.minimum) - subtotal;
      couponWarning = `Add ₹${shortfall.toLocaleString("en-IN")} more to activate coupon '${appliedCoupon.code}' (min. purchase ₹${Number(appliedCoupon.minimum).toLocaleString("en-IN")})`;
      discount = 0;
    } else {
      if (appliedCoupon.type === "Percentage (%)") {
        discount = Math.round((subtotal * Number(appliedCoupon.value)) / 100);
      } else {
        discount = Math.min(Number(appliedCoupon.value), subtotal);
      }
      discount = Math.max(0, Math.min(discount, subtotal));
    }
  }

  // Dynamic shipping calculation from Admin ShippingConfig
  const netSubtotal = Math.max(0, subtotal - discount);
  let shipping = 0;
  let shippingLabel = "Free Shipping";

  if (netSubtotal > 0 && shippingConfig && shippingConfig.isActive !== false) {
    if (
      shippingConfig.freeShippingAbove !== null &&
      shippingConfig.freeShippingAbove !== undefined &&
      netSubtotal >= Number(shippingConfig.freeShippingAbove)
    ) {
      shipping = 0;
      shippingLabel = "Free Shipping";
    } else if (
      shippingConfig.enableTieredShipping &&
      Array.isArray(shippingConfig.tiers) &&
      shippingConfig.tiers.length > 0
    ) {
      const matched = shippingConfig.tiers.find((t) => {
        const min = Number(t.minAmount) || 0;
        const max =
          t.maxAmount !== null && t.maxAmount !== undefined
            ? Number(t.maxAmount)
            : Infinity;
        return netSubtotal >= min && netSubtotal <= max;
      });
      if (matched) {
        shipping = Number(matched.charge) || 0;
        shippingLabel =
          matched.label ||
          (matched.maxAmount !== null && matched.maxAmount !== undefined
            ? `₹${matched.minAmount}–₹${matched.maxAmount} Slab`
            : `₹${matched.minAmount}+ Slab`);
      } else {
        shipping = Number(shippingConfig.defaultShippingCharge) || 0;
        shippingLabel = shipping === 0 ? "Free Shipping" : "Standard Shipping";
      }
    } else {
      shipping = Number(shippingConfig.defaultShippingCharge) || 0;
      shippingLabel = shipping === 0 ? "Free Shipping" : "Standard Shipping";
    }
  }

  const tax = 0;
  const total = Math.max(0, netSubtotal + shipping + tax);

  const applyCoupon = async (codeToApply, currentSubtotal = subtotal) => {
    const code = (codeToApply || "").trim().toUpperCase();
    if (!code) {
      throw new Error("Please enter a coupon code.");
    }

    const calcSubtotal = Number(currentSubtotal) || subtotal;
    if (calcSubtotal <= 0) {
      throw new Error("Your cart is empty. Add artworks to apply coupon.");
    }

    const res = await fetch(`${COUPONS_API_URL}/validate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, cartTotal: calcSubtotal }),
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.message || "Failed to validate coupon code.");
    }

    setAppliedCoupon(data.coupon);
    return data;
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    try {
      localStorage.removeItem("art_culture_applied_coupon");
    } catch (e) {}
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        cartCount,
        selectedItems,
        subtotal,
        discount,
        couponWarning,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        shipping,
        shippingLabel,
        shippingConfig,
        tax,
        total,
        isInCart,
        getItemQuantity,
        addToCart,
        removeFromCart,
        updateQuantity,
        changeQuantity,
        toggleSelection,
        toggleSelectAll,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};

export default CartContext;

