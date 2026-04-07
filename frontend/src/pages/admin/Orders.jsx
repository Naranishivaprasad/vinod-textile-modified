import { useEffect, useState } from "react";
import {
  CheckCircle, XCircle, Trash2, Play,
  ChevronDown, User, Mail, Phone, Package, FileText, Mic, Image as ImageIcon,
  ZoomIn, X, Volume2, Palette
} from "lucide-react";
import { orderAPI } from "../../services/api";
import StatusBadge from "../../components/shared/StatusBadge";
import toast from "react-hot-toast";

const fmt = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

const STATUS_OPTIONS = ["all", "pending", "accepted", "rejected", "completed"];

function ImageLightbox({ src, onClose }) {
  return (
    <div className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="relative max-w-3xl w-full" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="absolute -top-10 right-0 text-white/70 hover:text-white flex items-center gap-1 text-sm">
          <X size={16} /> Close
        </button>
        <img src={src} alt="Reference" className="w-full max-h-[80vh] object-contain rounded-2xl shadow-2xl" />
      </div>
    </div>
  );
}

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [expandedId, setExpandedId] = useState(null);
  const [actionLoading, setActionLoading] = useState({});
  const [adminNotes, setAdminNotes] = useState({});
  const [lightboxSrc, setLightboxSrc] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = statusFilter !== "all" ? { status: statusFilter } : {};
      const { data } = await orderAPI.getAll(params);
      setOrders(data.orders);
    } catch {
      toast.error("Failed to load orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, [statusFilter]);

  const updateStatus = async (orderId, status) => {
    setActionLoading((p) => ({ ...p, [orderId]: status }));
    try {
      await orderAPI.updateStatus(orderId, {
        status,
        adminNote: adminNotes[orderId] || "",
      });
      toast.success(`Order ${status}!`);
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || "Action failed.");
    } finally {
      setActionLoading((p) => ({ ...p, [orderId]: null }));
    }
  };

  const deleteOrder = async (orderId) => {
    if (!window.confirm("Delete this order permanently?")) return;
    try {
      await orderAPI.delete(orderId);
      toast.success("Order deleted.");
      setOrders((prev) => prev.filter((o) => o._id !== orderId));
    } catch {
      toast.error("Delete failed.");
    }
  };

  const isActing = (id, action) => actionLoading[id] === action;

  return (
    <div className="space-y-6 page-enter">
      {/* Lightbox */}
      {lightboxSrc && <ImageLightbox src={lightboxSrc} onClose={() => setLightboxSrc(null)} />}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#1a1a2e]">Order Management</h1>
          <p className="text-gray-500 mt-1">{orders.length} order{orders.length !== 1 ? "s" : ""} found</p>
        </div>

        {/* Status Filter */}
        <div className="flex gap-2 flex-wrap">
          {STATUS_OPTIONS.map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-4 py-2 rounded-xl text-sm font-medium capitalize border-2 transition-all ${
                statusFilter === s
                  ? "bg-[#C9952A] border-[#C9952A] text-white shadow-md"
                  : "border-[#E0D5C5] text-gray-600 hover:border-[#C9952A] hover:text-[#C9952A] bg-white"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Orders */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="skeleton h-28 rounded-2xl" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-2xl p-16 text-center border border-[#E0D5C5]">
          <Package size={48} className="mx-auto mb-3 text-[#E0D5C5]" />
          <p className="text-gray-500">No orders found for this filter.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const isExpanded = expandedId === order._id;
            const hasCustomDesign = order.customDesign?.image || order.customDesign?.audio || order.customDesign?.description;
            return (
              <div
                key={order._id}
                className="bg-white rounded-2xl border border-[#E0D5C5] shadow-sm overflow-hidden"
              >
                {/* Order Header */}
                <div
                  className="p-5 cursor-pointer hover:bg-[#FAF7F2] transition-colors"
                  onClick={() => setExpandedId(isExpanded ? null : order._id)}
                >
                  <div className="flex items-start gap-4">
                    {/* Product Image / Custom Order Icon */}
                    <div className="w-14 h-14 rounded-xl overflow-hidden flex-shrink-0">
                      {order.orderType === "custom" ? (
                        <div className="w-full h-full flex items-center justify-center"
                          style={{ background: "linear-gradient(135deg, #1a1a2e, #0f3460)" }}>
                          <Palette size={22} className="text-[#C9952A]" />
                        </div>
                      ) : order.productId?.images?.[0] ? (
                        <img src={order.productId.images[0]} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-[#F0EBE1] flex items-center justify-center text-2xl">🧵</div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-[#1a1a2e]">{order.userDetails?.name}</p>
                        <StatusBadge status={order.status} />
                        {hasCustomDesign && (
                          <span className="inline-flex items-center gap-1 bg-[#C9952A]/10 text-[#C9952A] text-[10px] font-semibold px-2 py-0.5 rounded-full">
                            {order.customDesign?.image && <ImageIcon size={9} />}
                            {order.customDesign?.audio && <Volume2 size={9} />}
                            Custom Design
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500 mt-0.5">
                        {order.orderType === "custom"
                          ? "Custom Design Order"
                          : `${order.productId?.title ?? "—"} · ${order.productId?.category ?? ""}`}
                      </p>
                      <div className="flex gap-4 mt-1.5 text-sm">
                        <span className="text-gray-500">Qty: <strong className="text-gray-800">{order.quantity}</strong></span>
                        <span className="text-[#C9952A] font-bold">{order.totalPrice > 0 ? fmt(order.totalPrice) : "Price TBD"}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-xs text-gray-400">
                        {new Date(order.createdAt).toLocaleDateString("en-IN")}
                      </span>
                      <ChevronDown
                        size={18}
                        className={`text-gray-400 transition-transform ${isExpanded ? "rotate-180" : ""}`}
                      />
                    </div>
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="border-t border-[#F0EBE1] p-5 space-y-5 bg-[#FAF7F2]/60">
                    {/* Customer Details */}
                    <div className="bg-white rounded-xl p-4 border border-[#E0D5C5]">
                      <p className="text-xs font-semibold text-[#6B6B6B] uppercase tracking-wider mb-3">Customer Details</p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="flex items-center gap-2 text-sm">
                          <div className="w-8 h-8 bg-[#F0EBE1] rounded-lg flex items-center justify-center flex-shrink-0">
                            <User size={14} className="text-[#C9952A]" />
                          </div>
                          <div>
                            <p className="text-xs text-gray-400">Name</p>
                            <p className="font-medium text-gray-800">{order.userDetails?.name}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <div className="w-8 h-8 bg-[#F0EBE1] rounded-lg flex items-center justify-center flex-shrink-0">
                            <Mail size={14} className="text-[#C9952A]" />
                          </div>
                          <div>
                            <p className="text-xs text-gray-400">Email</p>
                            <p className="font-medium text-gray-800">{order.userDetails?.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <div className="w-8 h-8 bg-[#F0EBE1] rounded-lg flex items-center justify-center flex-shrink-0">
                            <Phone size={14} className="text-[#C9952A]" />
                          </div>
                          <div>
                            <p className="text-xs text-gray-400">Phone</p>
                            <p className="font-medium text-gray-800">{order.userDetails?.phone || "—"}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Custom Design — prominently shown */}
                    {hasCustomDesign && (
                      <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-4 border border-[#E0D5C5] space-y-4">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 bg-purple-600 rounded-lg flex items-center justify-center">
                            <Sparkles size={14} className="text-white" />
                          </div>
                          <p className="text-sm font-bold text-purple-800">Customer's Custom Design Reference</p>
                        </div>

                        {/* Reference Image */}
                        {order.customDesign?.image && (
                          <div>
                            <p className="text-xs font-semibold text-purple-600 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                              <ImageIcon size={11} /> Reference Image
                            </p>
                            <div
                              className="relative group cursor-pointer inline-block"
                              onClick={() => setLightboxSrc(order.customDesign.image)}
                            >
                              <img
                                src={order.customDesign.image}
                                alt="Custom Design Reference"
                                className="w-full max-w-sm h-52 object-cover rounded-xl border-2 border-[#E0D5C5] shadow-md transition-transform group-hover:scale-[1.01]"
                              />
                              <div className="absolute inset-0 bg-purple-900/30 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex items-center justify-center">
                                <div className="bg-white/90 rounded-full px-3 py-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#C9952A]">
                                  <ZoomIn size={14} /> View Full Size
                                </div>
                              </div>
                            </div>
                            <p className="text-xs text-purple-500 mt-1.5 flex items-center gap-1">
                              <ZoomIn size={10} /> Click image to enlarge
                            </p>
                          </div>
                        )}

                        {/* Reference Audio */}
                        {order.customDesign?.audio && (
                          <div>
                            <p className="text-xs font-semibold text-purple-600 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                              <Mic size={11} /> Reference Audio Note
                            </p>
                            <div className="bg-white rounded-xl border border-[#E0D5C5] p-3 flex items-center gap-3 max-w-sm shadow-sm">
                              <div className="w-10 h-10 bg-[#C9952A]/10 rounded-xl flex items-center justify-center flex-shrink-0">
                                <Volume2 size={18} className="text-purple-600" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-semibold text-[#C9952A] mb-1.5">Customer Audio Brief</p>
                                <audio controls src={order.customDesign.audio} className="w-full h-8" style={{ height: "32px" }} />
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Description */}
                        {order.customDesign?.description && (
                          <div>
                            <p className="text-xs font-semibold text-purple-600 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                              <FileText size={11} /> Design Brief
                            </p>
                            <div className="bg-white rounded-xl border border-[#E0D5C5] px-4 py-3 shadow-sm">
                              <p className="text-sm text-gray-700 leading-relaxed">{order.customDesign.description}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Admin Note */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Admin Note (optional)
                      </label>
                      <textarea
                        rows={2}
                        value={adminNotes[order._id] || order.adminNote || ""}
                        onChange={(e) =>
                          setAdminNotes((p) => ({ ...p, [order._id]: e.target.value }))
                        }
                        placeholder="Add a note for this order..."
                        className="input-field resize-none text-sm"
                      />
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3 flex-wrap">
                      {order.status !== "accepted" && order.status !== "completed" && (
                        <button
                          onClick={() => updateStatus(order._id, "accepted")}
                          disabled={!!actionLoading[order._id]}
                          className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors"
                        >
                          {isActing(order._id, "accepted") ? (
                            <span className="w-4 h-4 border border-white/30 border-t-white rounded-full animate-spin" />
                          ) : <CheckCircle size={15} />}
                          Accept
                        </button>
                      )}

                      {order.status === "accepted" && (
                        <button
                          onClick={() => updateStatus(order._id, "completed")}
                          disabled={!!actionLoading[order._id]}
                          className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors"
                        >
                          {isActing(order._id, "completed") ? (
                            <span className="w-4 h-4 border border-white/30 border-t-white rounded-full animate-spin" />
                          ) : <Play size={15} />}
                          Mark Complete
                        </button>
                      )}

                      {order.status !== "rejected" && order.status !== "completed" && (
                        <button
                          onClick={() => updateStatus(order._id, "rejected")}
                          disabled={!!actionLoading[order._id]}
                          className="flex items-center gap-2 bg-red-100 hover:bg-red-200 text-red-600 text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors"
                        >
                          {isActing(order._id, "rejected") ? (
                            <span className="w-4 h-4 border-2 border-red-300 border-t-red-600 rounded-full animate-spin" />
                          ) : <XCircle size={15} />}
                          Reject
                        </button>
                      )}

                      <button
                        onClick={() => deleteOrder(order._id)}
                        className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-600 text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors ml-auto"
                      >
                        <Trash2 size={15} />
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// Quick fix: import Sparkles
function Sparkles({ size, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>
    </svg>
  );
}
