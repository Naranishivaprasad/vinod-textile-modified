const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // productId is optional — null means it's a pure custom design order
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      default: null,
    },
    orderType: {
      type: String,
      enum: ["catalog", "custom"],
      default: "catalog",
    },
    quantity: { type: Number, required: true, min: 1 },
    totalPrice: { type: Number, default: 0 }, // 0 = TBD for custom orders
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "completed"],
      default: "pending",
    },
    customDesign: {
      image:       { type: String, default: "" },
      images:      [{ type: String }],           // multiple design images
      audio:       { type: String, default: "" },
      description: { type: String, default: "" },
    },
    userDetails: {
      name:  { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String },
    },
    adminNote: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
