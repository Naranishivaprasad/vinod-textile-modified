const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { uploadImage, uploadAudio } = require("../config/cloudinary");

// Helper to handle multer + cloudinary errors cleanly
const handleUpload = (uploadMiddleware) => (req, res, next) => {
  uploadMiddleware(req, res, (err) => {
    if (err) {
      // Multer errors (file size, file type)
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({ success: false, message: "File too large. Maximum size allowed is 10MB." });
      }
      // Our custom filter error or cloudinary error
      return res.status(400).json({ success: false, message: err.message || "Upload failed." });
    }
    next();
  });
};

// POST /api/upload/image
router.post("/image", protect, handleUpload(uploadImage.single("image")), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No image file received. Make sure the field name is 'image'." });
    }
    console.log("✅ Image uploaded:", req.file.path);
    res.json({
      success: true,
      message: "Image uploaded successfully.",
      url: req.file.path,
    });
  } catch (error) {
    console.error("Upload route error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/upload/audio
router.post("/audio", protect, handleUpload(uploadAudio.single("audio")), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No audio file received. Make sure the field name is 'audio'." });
    }
    console.log("✅ Audio uploaded:", req.file.path);
    res.json({
      success: true,
      message: "Audio uploaded successfully.",
      url: req.file.path,
    });
  } catch (error) {
    console.error("Upload route error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
