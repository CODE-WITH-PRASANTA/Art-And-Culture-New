const ShippingConfig = require("../models/ShippingConfig");

/**
 * Compute applicable shipping charge and label for a given order amount.
 */
const calculateShippingAmount = (orderAmount, config) => {
  const amount = Number(orderAmount) || 0;
  if (amount <= 0 || !config || config.isActive === false) {
    return { charge: 0, label: "Free Shipping" };
  }

  if (
    config.freeShippingAbove !== null &&
    config.freeShippingAbove !== undefined &&
    amount >= Number(config.freeShippingAbove)
  ) {
    return { charge: 0, label: "Free Shipping" };
  }

  if (config.enableTieredShipping && Array.isArray(config.tiers) && config.tiers.length > 0) {
    const matched = config.tiers.find((t) => {
      const min = Number(t.minAmount) || 0;
      const hasMax = t.maxAmount !== null && t.maxAmount !== undefined;
      const max = hasMax ? Number(t.maxAmount) : Infinity;
      return amount >= min && amount <= max;
    });

    if (matched) {
      const charge = Number(matched.charge) || 0;
      const label =
        matched.label ||
        (matched.maxAmount !== null && matched.maxAmount !== undefined
          ? `₹${matched.minAmount}–₹${matched.maxAmount} Slab`
          : `₹${matched.minAmount}+ Slab`);
      return { charge, label: charge === 0 ? "Free Shipping" : label };
    }
  }

  const defaultCharge = Number(config.defaultShippingCharge) || 0;
  return {
    charge: defaultCharge,
    label: defaultCharge === 0 ? "Free Shipping" : "Standard Shipping",
  };
};

// @desc    Get active shipping configuration
// @route   GET /api/shipping
// @access  Public / Admin
const getShippingConfig = async (req, res) => {
  try {
    let config = await ShippingConfig.findOne().sort({ updatedAt: -1 });
    if (!config) {
      config = await ShippingConfig.create({
        defaultShippingCharge: 0,
        freeShippingAbove: null,
        enableTieredShipping: true,
        tiers: [],
        isActive: true,
      });
    }

    return res.status(200).json({
      success: true,
      data: config,
    });
  } catch (error) {
    console.error("Error in getShippingConfig:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch shipping configuration.",
      error: error.message,
    });
  }
};

// @desc    Update shipping configuration
// @route   PUT /api/shipping
// @access  Admin
const updateShippingConfig = async (req, res) => {
  try {
    const {
      defaultShippingCharge,
      freeShippingAbove,
      enableTieredShipping,
      tiers,
      isActive,
    } = req.body;

    const defaultCharge = Number(defaultShippingCharge ?? 0);
    if (isNaN(defaultCharge) || defaultCharge < 0) {
      return res.status(400).json({
        success: false,
        message: "Default shipping charge must be 0 or greater.",
      });
    }

    let parsedThreshold = null;
    if (
      freeShippingAbove !== null &&
      freeShippingAbove !== undefined &&
      String(freeShippingAbove).trim() !== ""
    ) {
      parsedThreshold = Number(freeShippingAbove);
      if (isNaN(parsedThreshold) || parsedThreshold < 0) {
        return res.status(400).json({
          success: false,
          message: "Free shipping threshold must be 0 or greater.",
        });
      }
    }

    const cleanedTiers = [];
    if (Array.isArray(tiers)) {
      for (let i = 0; i < tiers.length; i++) {
        const t = tiers[i] || {};
        const minAmount = Number(t.minAmount);
        const hasMax =
          t.maxAmount !== null &&
          t.maxAmount !== undefined &&
          String(t.maxAmount).trim() !== "";
        const maxAmount = hasMax ? Number(t.maxAmount) : null;
        const charge = Number(t.charge);

        if (isNaN(minAmount) || minAmount < 0) {
          return res.status(400).json({
            success: false,
            message: `Slab #${i + 1}: Min amount must be 0 or greater.`,
          });
        }
        if (maxAmount !== null && (isNaN(maxAmount) || maxAmount < minAmount)) {
          return res.status(400).json({
            success: false,
            message: `Slab #${i + 1}: Max amount must be greater than or equal to Min amount.`,
          });
        }
        if (isNaN(charge) || charge < 0) {
          return res.status(400).json({
            success: false,
            message: `Slab #${i + 1}: Shipping charge must be 0 or greater.`,
          });
        }

        cleanedTiers.push({
          minAmount,
          maxAmount,
          charge,
          label: String(t.label || "").trim(),
        });
      }

      // Sort by minAmount and check for overlaps
      cleanedTiers.sort((a, b) => a.minAmount - b.minAmount);
      for (let i = 1; i < cleanedTiers.length; i++) {
        const prev = cleanedTiers[i - 1];
        const curr = cleanedTiers[i];
        if (prev.maxAmount === null || prev.maxAmount >= curr.minAmount) {
          return res.status(400).json({
            success: false,
            message: `Overlapping shipping slabs detected: (₹${prev.minAmount}–${
              prev.maxAmount ?? "+"
            }) and (₹${curr.minAmount}–${curr.maxAmount ?? "+"}).`,
          });
        }
      }
    }

    let config = await ShippingConfig.findOne().sort({ updatedAt: -1 });
    if (!config) {
      config = new ShippingConfig();
    }

    config.defaultShippingCharge = defaultCharge;
    config.freeShippingAbove = parsedThreshold;
    config.enableTieredShipping =
      enableTieredShipping !== undefined ? Boolean(enableTieredShipping) : true;
    config.tiers = cleanedTiers;
    config.isActive = isActive !== undefined ? Boolean(isActive) : true;

    const saved = await config.save();

    return res.status(200).json({
      success: true,
      message: "Shipping settings updated successfully.",
      data: saved,
    });
  } catch (error) {
    console.error("Error in updateShippingConfig:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update shipping configuration.",
      error: error.message,
    });
  }
};

module.exports = {
  getShippingConfig,
  updateShippingConfig,
  calculateShippingAmount,
};
