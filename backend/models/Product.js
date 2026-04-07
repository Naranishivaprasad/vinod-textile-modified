const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ["Stage", "Ceiling", "Hall", "Chair Cover", "Table Cover", "Pillar", "Backdrop", "Sash & Ribbon", "Other"],
    },
    images: [{ type: String }],
    pricePerUnit: { type: Number, required: true, min: 0 },
    description: { type: String, trim: true },
    isPopular: { type: Boolean, default: false },
    isNew: { type: Boolean, default: false },
    stock: { type: Number, default: 0 },
    deliveryDays: { type: Number, default: 7, min: 1 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
