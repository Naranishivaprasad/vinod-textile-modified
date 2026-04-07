const express = require("express");
const router = express.Router();
const { protect, isAdmin } = require("../middleware/authMiddleware");
const {
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");
const {
  getAllOrders,
  updateOrderStatus,
  deleteOrder,
  getDashboardStats,
} = require("../controllers/orderController");
const { getAllUsers, deleteUser } = require("../controllers/userController");

// All admin routes require auth + admin role
router.use(protect, isAdmin);

// Dashboard
router.get("/dashboard", getDashboardStats);

// Products
router.post("/products", createProduct);
router.put("/products/:id", updateProduct);
router.delete("/products/:id", deleteProduct);

// Orders
router.get("/orders", getAllOrders);
router.put("/orders/:id/status", updateOrderStatus);
router.delete("/orders/:id", deleteOrder);

// Users
router.get("/users", getAllUsers);
router.delete("/users/:id", deleteUser);

module.exports = router;
