const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const multer = require("multer");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ── Image storage ─────────────────────────────────────────────────────────────
const imageStorage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => ({
    folder: "vinod-textile/images",
    resource_type: "image",
    transformation: [{ width: 1200, crop: "limit", quality: "auto" }],
    // No allowed_formats restriction — Cloudinary validates on its side
    public_id: `img_${Date.now()}`,
  }),
});

// ── Audio storage ─────────────────────────────────────────────────────────────
const audioStorage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => ({
    folder: "vinod-textile/audio",
    resource_type: "video", // Cloudinary uses 'video' for audio files
    public_id: `audio_${Date.now()}`,
  }),
});

// ── Multer file filter — validate MIME types on our side ──────────────────────
const imageFilter = (req, file, cb) => {
  const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type: ${file.mimetype}. Only JPG, PNG, WEBP images are allowed.`), false);
  }
};

const audioFilter = (req, file, cb) => {
  const allowed = ["audio/mpeg", "audio/mp3", "audio/wav", "audio/ogg", "audio/mp4", "audio/m4a", "audio/x-m4a"];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type: ${file.mimetype}. Only MP3, WAV, OGG, M4A audio files are allowed.`), false);
  }
};

const uploadImage = multer({
  storage: imageStorage,
  fileFilter: imageFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

const uploadAudio = multer({
  storage: audioStorage,
  fileFilter: audioFilter,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
});

module.exports = { cloudinary, uploadImage, uploadAudio };
