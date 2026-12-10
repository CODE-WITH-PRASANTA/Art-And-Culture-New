const mongoose = require("mongoose");

const statSchema = new mongoose.Schema(
  {
    end: { type: Number, required: true, default: 0 },
    decimals: { type: Number, default: 0 },
    suffix: { type: String, trim: true, default: "" },
    label: { type: String, trim: true, required: true },
  },
  { _id: false }
);

const settingItemSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, required: true },
    description: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const bulletSchema = new mongoose.Schema(
  {
    label: { type: String, trim: true, default: "" },
    detail: { type: String, trim: true, required: true },
  },
  { _id: false }
);

const milestoneSchema = new mongoose.Schema(
  {
    badge: { type: String, trim: true, default: "" },
    title: { type: String, trim: true, required: true },
    paragraphs: { type: [String], default: [] },
    bullets: { type: [bulletSchema], default: [] },
    note: { type: String, trim: true, default: "" },
    side: { type: String, enum: ["Left", "Right"], default: "Left" },
    connector: { type: String, enum: ["Right", "Down", "None"], default: "Right" },
  },
  { _id: false }
);

const featureSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, required: true },
    text: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const aboutPageSchema = new mongoose.Schema(
  {
    hero: {
      eyebrow: { type: String, trim: true, default: "OUR STORY & OUR PASSION" },
      title: { type: String, trim: true, default: "Discover Our Essence" },
      description: { type: String, trim: true, default: "" },
      values: { type: [String], default: [] },
      stats: { type: [statSchema], default: [] },
      imageOne: { type: String, default: "" },
      imageTwo: { type: String, default: "" },
    },
    philosophy: {
      eyebrow: { type: String, trim: true, default: "OUR PHILOSOPHY" },
      title: { type: String, trim: true, default: "Our Artistic" },
      titleAccent: { type: String, trim: true, default: "Endeavor" },
      intro: { type: String, trim: true, default: "" },
      listHeading: { type: String, trim: true, default: "" },
      mediaLabel: { type: String, trim: true, default: "ARTISTRY & IMAGINATION" },
      mediaFooter: { type: String, trim: true, default: "CREATIVITY IN EVERYDAY LIFE" },
      image: { type: String, default: "" },
      settingsList: { type: [settingItemSchema], default: [] },
    },
    story: {
      milestones: { type: [milestoneSchema], default: [] },
    },
    special: {
      title: { type: String, trim: true, default: "MDF Lippon Art Kits" },
      intro: { type: String, trim: true, default: "" },
      subintro: { type: String, trim: true, default: "" },
      listHeading: { type: String, trim: true, default: "What makes it special:" },
      outro: { type: String, trim: true, default: "" },
      image: { type: String, default: "" },
      features: { type: [featureSchema], default: [] },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("AboutPage", aboutPageSchema);
