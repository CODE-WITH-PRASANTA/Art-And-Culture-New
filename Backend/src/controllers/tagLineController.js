const TagLine = require("../models/TagLine");

// @desc    Get all tag lines (optional ?isActive=true filter)
// @route   GET /api/taglines
// @access  Public / Admin
const getTagLines = async (req, res) => {
  try {
    const { isActive } = req.query;
    const filter = {};
    if (isActive !== undefined) {
      filter.isActive = isActive === "true" || isActive === true;
    }

    const tagLines = await TagLine.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: tagLines.length,
      data: tagLines,
    });
  } catch (error) {
    console.error("Error in getTagLines:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch tag lines",
      error: error.message,
    });
  }
};

// @desc    Create a new tag line
// @route   POST /api/taglines
// @access  Admin
const createTagLine = async (req, res) => {
  try {
    const { text, badgeText, link, isActive } = req.body;

    if (!text || !String(text).trim()) {
      return res.status(400).json({
        success: false,
        message: "Tag line text is required.",
      });
    }

    const created = await TagLine.create({
      text: String(text).trim(),
      badgeText: badgeText ? String(badgeText).trim() : "TAGLINE",
      link: link ? String(link).trim() : "",
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    return res.status(201).json({
      success: true,
      message: "Tag line created successfully!",
      data: created,
    });
  } catch (error) {
    console.error("Error in createTagLine:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create tag line",
      error: error.message,
    });
  }
};

// @desc    Update tag line
// @route   PUT /api/taglines/:id
// @access  Admin
const updateTagLine = async (req, res) => {
  try {
    const doc = await TagLine.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({
        success: false,
        message: "Tag line not found",
      });
    }

    const { text, badgeText, link, isActive } = req.body;
    if (text !== undefined) {
      if (!String(text).trim()) {
        return res.status(400).json({
          success: false,
          message: "Tag line text cannot be empty.",
        });
      }
      doc.text = String(text).trim();
    }
    if (badgeText !== undefined) doc.badgeText = String(badgeText).trim() || "TAGLINE";
    if (link !== undefined) doc.link = String(link).trim();
    if (isActive !== undefined) doc.isActive = Boolean(isActive);

    const saved = await doc.save();
    return res.status(200).json({
      success: true,
      message: "Tag line updated successfully!",
      data: saved,
    });
  } catch (error) {
    console.error("Error in updateTagLine:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update tag line",
      error: error.message,
    });
  }
};

// @desc    Delete tag line
// @route   DELETE /api/taglines/:id
// @access  Admin
const deleteTagLine = async (req, res) => {
  try {
    const doc = await TagLine.findByIdAndDelete(req.params.id);
    if (!doc) {
      return res.status(404).json({
        success: false,
        message: "Tag line not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Tag line deleted successfully!",
    });
  } catch (error) {
    console.error("Error in deleteTagLine:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete tag line",
      error: error.message,
    });
  }
};

module.exports = {
  getTagLines,
  createTagLine,
  updateTagLine,
  deleteTagLine,
};
