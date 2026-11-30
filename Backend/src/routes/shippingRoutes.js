const express = require("express");
const router = express.Router();
const {
  getShippingConfig,
  updateShippingConfig,
} = require("../controllers/shippingController");

router.get("/", getShippingConfig);
router.put("/", updateShippingConfig);

module.exports = router;
