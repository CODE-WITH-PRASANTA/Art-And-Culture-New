const SubCategory = require("../models/SubCategory");
const Category = require("../models/Category");

// Helper: Resolve parent category by ID or name
const resolveCategory = async (categoryIdOrName) => {
  if (!categoryIdOrName) return null;
  const val = String(categoryIdOrName).trim();

  // If valid ObjectId
  if (/^[0-9a-fA-F]{24}$/.test(val)) {
    const cat = await Category.findById(val);
    if (cat) return cat;
  }

  // Otherwise search by name (case-insensitive)
  return await Category.findOne({
    name: { $regex: new RegExp(`^${val}$`, "i") },
  });
};

// @desc    Get all subcategories with optional category / search filters
// @route   GET /api/subcategories
// @access  Public
const getSubCategories = async (req, res) => {
  try {
    const { category, search, status } = req.query;
    const filter = {};

    // Filter by parent category if provided
    if (category && category !== "All" && category !== "All Categories") {
      const parentCat = await resolveCategory(category);
      if (parentCat) {
        filter.category = parentCat._id;
      } else {
        // If query category name doesn't exist, check categoryName field or return empty
        filter.$or = [
          { categoryName: new RegExp(`^${category.trim()}$`, "i") },
        ];
      }
    }

    if (search && search.trim()) {
      filter.name = new RegExp(search.trim(), "i");
    }

    if (status && status !== "All") {
      filter.status = status;
    }

    const subCategories = await SubCategory.find(filter)
      .populate("category", "name status")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: subCategories.length,
      data: subCategories,
    });
  } catch (error) {
    console.error("Error in getSubCategories:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch subcategories",
      error: error.message,
    });
  }
};

// @desc    Get single subcategory by ID
// @route   GET /api/subcategories/:id
// @access  Public
const getSubCategoryById = async (req, res) => {
  try {
    const subCategory = await SubCategory.findById(req.params.id).populate(
      "category",
      "name status"
    );

    if (!subCategory) {
      return res.status(404).json({
        success: false,
        message: "Subcategory not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: subCategory,
    });
  } catch (error) {
    console.error("Error in getSubCategoryById:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch subcategory",
      error: error.message,
    });
  }
};

// @desc    Create new subcategory under a category with duplicate prevention
// @route   POST /api/subcategories
// @access  Admin
const createSubCategory = async (req, res) => {
  try {
    const { name, category, categoryId, description, status } = req.body;
    const trimmedName = (name || "").trim();

    if (!trimmedName) {
      return res.status(400).json({
        success: false,
        message: "Please enter a subcategory name.",
      });
    }

    const targetCategoryInput = categoryId || category;
    if (!targetCategoryInput) {
      return res.status(400).json({
        success: false,
        message: "Please select a parent category for this subcategory.",
      });
    }

    const parentCategory = await resolveCategory(targetCategoryInput);
    if (!parentCategory) {
      return res.status(400).json({
        success: false,
        message: "The selected parent category does not exist. Please select a valid category.",
      });
    }

    // Duplicate check under the same parent category (case-insensitive)
    const existing = await SubCategory.findOne({
      category: parentCategory._id,
      name: { $regex: new RegExp(`^${trimmedName}$`, "i") },
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: `Subcategory '${trimmedName}' already exists under '${parentCategory.name}'. Duplicate subcategories are not allowed under the same category.`,
      });
    }

    const slug = trimmedName
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");

    const newSubCategory = await SubCategory.create({
      name: trimmedName,
      slug,
      category: parentCategory._id,
      categoryName: parentCategory.name,
      description: (description || "").trim(),
      status: status || "Active",
    });

    const populated = await SubCategory.findById(newSubCategory._id).populate(
      "category",
      "name status"
    );

    return res.status(201).json({
      success: true,
      message: `Subcategory '${trimmedName}' created under '${parentCategory.name}' successfully.`,
      data: populated,
    });
  } catch (error) {
    console.error("Error in createSubCategory:", error);
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "This subcategory already exists under the selected category.",
      });
    }
    return res.status(500).json({
      success: false,
      message: "Failed to create subcategory",
      error: error.message,
    });
  }
};

// @desc    Update subcategory with duplicate validation
// @route   PUT /api/subcategories/:id
// @access  Admin
const updateSubCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, categoryId, description, status } = req.body;

    const subCategory = await SubCategory.findById(id);
    if (!subCategory) {
      return res.status(404).json({
        success: false,
        message: "Subcategory not found",
      });
    }

    let targetParentCategory = null;
    const targetCategoryInput = categoryId || category;

    if (targetCategoryInput) {
      targetParentCategory = await resolveCategory(targetCategoryInput);
      if (!targetParentCategory) {
        return res.status(400).json({
          success: false,
          message: "Selected parent category does not exist.",
        });
      }
    } else {
      targetParentCategory = await Category.findById(subCategory.category);
    }

    const targetCategoryId = targetParentCategory
      ? targetParentCategory._id
      : subCategory.category;
    const targetCategoryName = targetParentCategory
      ? targetParentCategory.name
      : subCategory.categoryName;

    const updates = {};
    const finalName = name !== undefined ? name.trim() : subCategory.name;

    if (!finalName) {
      return res.status(400).json({
        success: false,
        message: "Subcategory name cannot be empty.",
      });
    }

    // Check duplicate under target parent category
    const duplicate = await SubCategory.findOne({
      _id: { $ne: id },
      category: targetCategoryId,
      name: { $regex: new RegExp(`^${finalName}$`, "i") },
    });

    if (duplicate) {
      return res.status(400).json({
        success: false,
        message: `Subcategory '${finalName}' already exists under '${targetCategoryName}'. Duplicate subcategories are not allowed.`,
      });
    }

    updates.name = finalName;
    updates.category = targetCategoryId;
    updates.categoryName = targetCategoryName;

    if (name !== undefined) {
      updates.slug = finalName
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");
    }

    if (description !== undefined) updates.description = description.trim();
    if (status !== undefined) updates.status = status;

    const updated = await SubCategory.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).populate("category", "name status");

    return res.status(200).json({
      success: true,
      message: "Subcategory updated successfully.",
      data: updated,
    });
  } catch (error) {
    console.error("Error in updateSubCategory:", error);
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "This subcategory already exists under the selected category.",
      });
    }
    return res.status(500).json({
      success: false,
      message: "Failed to update subcategory",
      error: error.message,
    });
  }
};

// @desc    Delete subcategory
// @route   DELETE /api/subcategories/:id
// @access  Admin
const deleteSubCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await SubCategory.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Subcategory not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Subcategory deleted successfully.",
      id,
    });
  } catch (error) {
    console.error("Error in deleteSubCategory:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete subcategory",
      error: error.message,
    });
  }
};

module.exports = {
  getSubCategories,
  getSubCategoryById,
  createSubCategory,
  updateSubCategory,
  deleteSubCategory,
};
