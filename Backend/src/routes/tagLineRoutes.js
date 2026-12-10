const express = require("express");
const router = express.Router();
const {
  getTagLines,
  createTagLine,
  updateTagLine,
  deleteTagLine,
} = require("../controllers/tagLineController");

router.route("/")
  .get(getTagLines)
  .post(createTagLine);

router.route("/:id")
  .put(updateTagLine)
  .delete(deleteTagLine);

module.exports = router;
