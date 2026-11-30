const express = require("express");
const router = express.Router({ mergeParams: true });
const {
  getSubCategories,
  getSubCategoryById,
  createSubCategory,
  updateSubCategory,
  deleteSubCategory,
} = require("../controllers/subCategoryController");

// /api/subcategories or /api/categories/:categoryId/subcategories
router
  .route("/")
  .get(getSubCategories)
  .post(createSubCategory);

router
  .route("/:id")
  .get(getSubCategoryById)
  .put(updateSubCategory)
  .delete(deleteSubCategory);

module.exports = router;
