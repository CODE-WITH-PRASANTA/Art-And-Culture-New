const express = require("express");
const router = express.Router();
const {
  getAboutPage,
  updateAboutPage,
} = require("../controllers/aboutPageController");

router.get("/", getAboutPage);
router.put("/", updateAboutPage);

module.exports = router;
