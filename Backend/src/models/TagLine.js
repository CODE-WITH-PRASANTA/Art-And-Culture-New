const mongoose = require("mongoose");

const tagLineSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: [true, "Tag line text is required"],
      trim: true,
    },
    badgeText: {
      type: String,
      trim: true,
      default: "TAGLINE",
    },
    link: {
      type: String,
      trim: true,
      default: "",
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

tagLineSchema.virtual("id").get(function () {
  return this._id ? this._id.toHexString() : undefined;
});

tagLineSchema.set("toJSON", { virtuals: true });
tagLineSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("TagLine", tagLineSchema);
