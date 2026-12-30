const AboutPage = require("../models/AboutPage");
const { uploadBase64ToR2 } = require("../middleware/upload");

const saveAboutImage = async (dataUrl, prefix) => {
  return uploadBase64ToR2(dataUrl, "about", prefix);
};

const INITIAL_ABOUT_DATA = {
  hero: {
    eyebrow: "OUR STORY & OUR PASSION",
    title: "Discover Our Essence",
    description:
      "Our vision is to inspire a generation that values creativity, appreciates cultural heritage, and finds joy in making things by hand.",
    values: ["Integrity", "Diversity", "Accessibility", "Support"],
    stats: [
      { end: 65, decimals: 0, suffix: "K", label: "Customers" },
      { end: 1.5, decimals: 1, suffix: "K", label: "Collections" },
      { end: 800, decimals: 0, suffix: "", label: "Auctions" },
      { end: 1, decimals: 0, suffix: "K", label: "Bidders" },
    ],
    imageOne: "",
    imageTwo: "",
  },
  philosophy: {
    eyebrow: "OUR PHILOSOPHY",
    title: "Our Artistic",
    titleAccent: "Endeavor",
    intro:
      "At Art & Cultures, we want to make creativity a part of everyday life rather than an activity reserved for special occasions.",
    listHeading: "Our kits can be enjoyed in a variety of settings:",
    mediaLabel: "ARTISTRY & IMAGINATION",
    mediaFooter: "CREATIVITY IN EVERYDAY LIFE",
    image: "",
    settingsList: [
      { title: "At home", description: "Meaningful screen-free activities for children and families." },
      { title: "At school", description: "Art and craft activities that complement learning and creative exploration." },
      { title: "At birthdays and celebrations", description: "Memorable creative activities for children and guests." },
    ],
  },
  story: {
    milestones: [
      {
        badge: "08 • COMMUNITY",
        title: "Creativity, Culture, and Community",
        paragraphs: ["We believe creativity becomes more meaningful when it brings people together."],
        bullets: [],
        note: "Building a community where people discover art, share ideas, and inspire one another.",
        side: "Left",
        connector: "Right",
      },
    ],
  },
  special: {
    title: "MDF Lippon Art Kits",
    intro:
      "Our MDF Lippon Art Kits introduce creators to the beauty of Lippon-inspired art, known for its decorative patterns, raised textures, and traditional visual appeal.",
    subintro:
      "Inspired by the distinctive craft traditions of Kutch and Gujarat, these kits help children, beginners, and art enthusiasts explore geometric designs and decorative motifs.",
    listHeading: "What makes it special:",
    outro: "Making traditional art-inspired experiences approachable while honoring heritage craft forms.",
    image: "",
    features: [
      { title: "Indian Craft Traditions", text: "Creates an opportunity to discover Indian craft traditions." },
      { title: "Patterns & Symmetry", text: "Encourages creativity through patterns, symmetry, textures, and decoration." },
    ],
  },
};

const getAboutPage = async (req, res) => {
  try {
    let doc = await AboutPage.findOne().sort({ updatedAt: -1 });
    if (!doc) {
      doc = await AboutPage.create(INITIAL_ABOUT_DATA);
    }
    return res.status(200).json({ success: true, data: doc });
  } catch (error) {
    console.error("Error in getAboutPage:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch About Page content.", error: error.message });
  }
};

const updateAboutPage = async (req, res) => {
  try {
    const { hero, philosophy, story, special } = req.body;
    let doc = await AboutPage.findOne().sort({ updatedAt: -1 });
    if (!doc) doc = new AboutPage(INITIAL_ABOUT_DATA);

    if (hero) {
      const img1 = await saveAboutImage(hero.imageOne, "about-hero-1");
      const img2 = await saveAboutImage(hero.imageTwo, "about-hero-2");
      doc.hero = { ...doc.hero.toObject(), ...hero, imageOne: img1 !== undefined ? img1 : doc.hero.imageOne, imageTwo: img2 !== undefined ? img2 : doc.hero.imageTwo };
    }
    if (philosophy) {
      const philImg = await saveAboutImage(philosophy.image, "about-philosophy");
      doc.philosophy = { ...doc.philosophy.toObject(), ...philosophy, image: philImg !== undefined ? philImg : doc.philosophy.image };
    }
    if (story) {
      doc.story = {
        milestones: Array.isArray(story.milestones)
          ? story.milestones.map((m, idx) => ({
              ...m,
              side: m.side || (idx % 2 === 0 ? "Left" : "Right"),
              connector: m.connector || (idx === story.milestones.length - 1 ? "None" : idx % 2 === 0 ? "Right" : "Down"),
            }))
          : doc.story.milestones,
      };
    }
    if (special) {
      const specImg = await saveAboutImage(special.image, "about-special");
      doc.special = { ...doc.special.toObject(), ...special, image: specImg !== undefined ? specImg : doc.special.image };
    }

    const saved = await doc.save();
    return res.status(200).json({ success: true, message: "About Page content updated successfully!", data: saved });
  } catch (error) {
    console.error("Error in updateAboutPage:", error);
    return res.status(500).json({ success: false, message: "Failed to update About Page content.", error: error.message });
  }
};

module.exports = { getAboutPage, updateAboutPage };
