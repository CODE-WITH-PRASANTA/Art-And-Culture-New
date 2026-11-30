const express = require("express");
const router = express.Router();
const subCategoryRoutes = require("./subCategoryRoutes");
const {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("../controllers/categoryController");

// Nested route: /api/categories/:categoryId/subcategories
router.use("/:categoryId/subcategories", subCategoryRoutes);

// /api/categories
router
  .route("/")
  .get(getCategories)
  .post(createCategory);

// /api/categories/:id
router
  .route("/:id")
  .get(getCategoryById)
  .put(updateCategory)
  .delete(deleteCategory);

module.exports = router;
