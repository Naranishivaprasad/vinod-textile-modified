const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  createOrder,
  createCustomOrder,
  getUserOrders,
} = require("../controllers/orderController");

router.post("/",        protect, createOrder);
router.post("/custom",  protect, createCustomOrder);
router.get("/user",     protect, getUserOrders);

module.exports = router;
