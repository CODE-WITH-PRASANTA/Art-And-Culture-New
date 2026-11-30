const mongoose = require("mongoose");

const shippingTierSchema = new mongoose.Schema(
  {
    minAmount: {
      type: Number,
      required: true,
      min: [0, "Minimum amount cannot be negative"],
    },
    maxAmount: {
      type: Number,
      default: null, // null means unlimited upper bound
    },
    charge: {
      type: Number,
      required: true,
      min: [0, "Shipping charge cannot be negative"],
    },
    label: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { _id: false }
);

const shippingConfigSchema = new mongoose.Schema(
  {
    defaultShippingCharge: {
      type: Number,
      required: true,
      default: 0,
      min: [0, "Default shipping charge cannot be negative"],
    },
    freeShippingAbove: {
      type: Number,
      default: null,
      min: [0, "Free shipping threshold cannot be negative"],
    },
    enableTieredShipping: {
      type: Boolean,
      default: true,
    },
    tiers: {
      type: [shippingTierSchema],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

shippingConfigSchema.virtual("id").get(function () {
  return this._id ? this._id.toHexString() : undefined;
});

shippingConfigSchema.set("toJSON", { virtuals: true });
shippingConfigSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("ShippingConfig", shippingConfigSchema);
