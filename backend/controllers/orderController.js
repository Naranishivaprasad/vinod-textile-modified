const Order = require("../models/Order");
const Product = require("../models/Product");

const calculatePrice = (pricePerUnit, qty) =>
  qty > 500 ? pricePerUnit * qty * 0.9 : pricePerUnit * qty;

// POST /api/orders  — catalog order (has productId)
const createOrder = async (req, res) => {
  try {
    const { productId, quantity, customDesign } = req.body;

    const product = await Product.findById(productId);
    if (!product)
      return res.status(404).json({ success: false, message: "Product not found." });

    const totalPrice = calculatePrice(product.pricePerUnit, quantity);

    const order = await Order.create({
      userId:   req.user._id,
      productId,
      orderType: "catalog",
      quantity,
      totalPrice,
      customDesign: customDesign || {},
      userDetails: {
        name:  req.user.name,
        email: req.user.email,
        phone: req.user.phone || "",
      },
    });

    await order.populate("productId");
    res.status(201).json({ success: true, message: "Order placed successfully.", order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/orders/custom  — custom design order (no productId)
const createCustomOrder = async (req, res) => {
  try {
    const { quantity, customDesign } = req.body;

    if (!customDesign?.description && !customDesign?.image && (!customDesign?.images?.length)) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least a design description or image.",
      });
    }

    const order = await Order.create({
      userId:    req.user._id,
      productId: null,
      orderType: "custom",
      quantity:  Number(quantity) || 1,
      totalPrice: 0, // TBD — admin will quote
      customDesign: {
        image:       customDesign.image       || "",
        images:      customDesign.images      || [],
        audio:       customDesign.audio       || "",
        description: customDesign.description || "",
      },
      userDetails: {
        name:  req.user.name,
        email: req.user.email,
        phone: req.user.phone || "",
      },
    });

    res.status(201).json({
      success: true,
      message: "Custom design order submitted. Our team will review and contact you within 24 hours.",
      order,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/orders/user
const getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user._id })
      .populate("productId")
      .sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/admin/orders
const getAllOrders = async (req, res) => {
  try {
    const { status, category } = req.query;
    const filter = {};
    if (status) filter.status = status;

    let orders = await Order.find(filter)
      .populate("userId", "name email phone")
      .populate("productId")
      .sort({ createdAt: -1 });

    if (category) {
      orders = orders.filter((o) => o.productId?.category === category);
    }

    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/admin/orders/:id/status
const updateOrderStatus = async (req, res) => {
  try {
    const { status, adminNote } = req.body;
    const validStatuses = ["pending", "accepted", "rejected", "completed"];

    if (!validStatuses.includes(status))
      return res.status(400).json({ success: false, message: "Invalid status." });

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status, adminNote },
      { new: true }
    ).populate("productId");

    if (!order)
      return res.status(404).json({ success: false, message: "Order not found." });

    res.json({ success: true, message: `Order ${status}.`, order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/admin/orders/:id
const deleteOrder = async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order)
      return res.status(404).json({ success: false, message: "Order not found." });
    res.json({ success: true, message: "Order deleted." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Dashboard stats
const getDashboardStats = async (req, res) => {
  try {
    const [total, pending, accepted, rejected, completed, customTotal] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ status: "pending" }),
      Order.countDocuments({ status: "accepted" }),
      Order.countDocuments({ status: "rejected" }),
      Order.countDocuments({ status: "completed" }),
      Order.countDocuments({ orderType: "custom" }),
    ]);

    const recentOrders = await Order.find()
      .populate("userId", "name email")
      .populate("productId", "title category")
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      stats: { total, pending, accepted, rejected, completed, customTotal },
      recentOrders,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createOrder,
  createCustomOrder,
  getUserOrders,
  getAllOrders,
  updateOrderStatus,
  deleteOrder,
  getDashboardStats,
};
