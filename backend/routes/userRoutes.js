const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  getProfile,
  updateProfile,
  addFavorite,
  removeFavorite,
  getFavorites,
} = require("../controllers/userController");

router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);
router.get("/favorites", protect, getFavorites);
router.post("/favorites/:productId", protect, addFavorite);
router.delete("/favorites/:productId", protect, removeFavorite);

module.exports = router;
