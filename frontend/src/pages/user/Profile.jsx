import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  User, ShoppingBag, Heart, Edit2, Save, X,
  Camera, Phone, Mail, Package
} from "lucide-react";
import { userAPI, uploadAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import ProductCard from "../../components/shared/ProductCard";
import StatusBadge from "../../components/shared/StatusBadge";
import toast from "react-hot-toast";

const fmt = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

const TABS = [
  { key: "info", label: "My Profile", icon: User },
  { key: "orders", label: "My Orders", icon: ShoppingBag },
  { key: "favorites", label: "Favorites", icon: Heart },
];

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get("tab") || "info");

  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "" });
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [profileRes, ordersRes, favRes] = await Promise.all([
        userAPI.getProfile(),
        userAPI.getFavorites(),
        userAPI.getFavorites(),
      ]);
      setProfile(profileRes.data.user);
      setForm({ name: profileRes.data.user.name, phone: profileRes.data.user.phone || "" });

      const ordersData = await import("../../services/api").then(m => m.orderAPI.getUserOrders());
      setOrders(ordersData.data.orders);
      setFavorites(profileRes.data.user.favorites || []);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleTabChange = (key) => {
    setActiveTab(key);
    setSearchParams({ tab: key });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await userAPI.updateProfile(form);
      setProfile(data.user);
      updateUser({ name: data.user.name, phone: data.user.phone });
      setEditing(false);
      toast.success("Profile updated! ✅");
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed.");
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const fd = new FormData();
      fd.append("image", file);
      const { data } = await uploadAPI.image(fd);
      await userAPI.updateProfile({ profileImage: data.url });
      setProfile((p) => ({ ...p, profileImage: data.url }));
      updateUser({ profileImage: data.url });
      toast.success("Photo updated! 📷");
    } catch {
      toast.error("Photo upload failed.");
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleRemoveFavorite = async (productId) => {
    try {
      await userAPI.removeFavorite(productId);
      setFavorites((f) => f.filter((p) => p._id !== productId));
      toast.success("Removed from favorites.");
    } catch {
      toast.error("Something went wrong.");
    }
  };

  if (loading) return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="skeleton h-32 rounded-2xl mb-6" />
      <div className="skeleton h-12 rounded-xl mb-4" />
      <div className="skeleton h-64 rounded-2xl" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF7F2] page-enter">
      {/* Header banner */}
      <div className="bg-gradient-to-r from-primary-dark to-primary h-32" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 -mt-16 pb-16">
        {/* Avatar card */}
        <div className="bg-white rounded-2xl shadow-md p-6 mb-6 flex flex-col sm:flex-row items-center sm:items-end gap-5">
          <div className="relative flex-shrink-0">
            <div className="w-24 h-24 rounded-2xl overflow-hidden border-4 border-white shadow-lg bg-[#F0EBE1]">
              {profile?.profileImage ? (
                <img src={profile.profileImage} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-4xl font-bold text-[#C9952A] bg-[#FAF7F2]">
                  {profile?.name?.[0]?.toUpperCase()}
                </div>
              )}
            </div>
            <label className="absolute -bottom-2 -right-2 w-8 h-8 bg-[#C9952A] rounded-full flex items-center justify-center cursor-pointer hover:bg-[#C9952A]-light transition-colors shadow-md">
              {uploadingPhoto ? (
                <span className="w-4 h-4 border border-white/30 border-t-white rounded-full animate-spin" />
              ) : <Camera size={14} className="text-white" />}
              <input type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
            </label>
          </div>

          <div className="flex-1 text-center sm:text-left">
            <h2 className="font-display text-2xl font-bold text-[#1a1a2e]">{profile?.name}</h2>
            <p className="text-secondary text-sm">{profile?.email}</p>
          </div>

          <div className="flex gap-3 text-center">
            <div className="bg-[#FAF7F2] rounded-xl px-5 py-3">
              <p className="font-bold text-xl text-[#C9952A]">{orders.length}</p>
              <p className="text-xs text-gray-500">Orders</p>
            </div>
            <div className="bg-[#FAF7F2] rounded-xl px-5 py-3">
              <p className="font-bold text-xl text-[#C9952A]">{favorites.length}</p>
              <p className="text-xs text-gray-500">Favorites</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl shadow-sm border border-[#E0D5C5] mb-6 p-1.5 flex gap-1">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => handleTabChange(key)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeTab === key
                  ? "bg-[#C9952A] text-white shadow-md shadow-primary/30"
                  : "text-gray-500 hover:text-[#C9952A] hover:bg-[#FAF7F2]"
              }`}
            >
              <Icon size={15} />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>

        {/* ── Profile Info Tab ─────────────────────────────── */}
        {activeTab === "info" && (
          <div className="bg-white rounded-2xl shadow-sm border border-[#E0D5C5] p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-display font-semibold text-xl text-[#1a1a2e]">Personal Information</h3>
              {!editing ? (
                <button
                  onClick={() => setEditing(true)}
                  className="flex items-center gap-1.5 text-sm text-[#C9952A] font-medium hover:underline"
                >
                  <Edit2 size={14} /> Edit
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={() => setEditing(false)}
                    className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700"
                  >
                    <X size={14} /> Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-1.5 btn-primary !py-2 !px-4 text-sm"
                  >
                    {saving ? <span className="w-4 h-4 border border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={14} />}
                    Save
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-5">
              {/* Name */}
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-gray-600 mb-1.5">
                  <User size={14} className="text-[#C9952A]" /> Full Name
                </label>
                {editing ? (
                  <input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="input-field"
                  />
                ) : (
                  <p className="text-[#1a1a2e] font-medium bg-[#FAF7F2] rounded-xl px-4 py-3">{profile?.name}</p>
                )}
              </div>

              {/* Email (readonly) */}
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-gray-600 mb-1.5">
                  <Mail size={14} className="text-[#C9952A]" /> Email
                </label>
                <p className="text-gray-500 bg-gray-50 rounded-xl px-4 py-3">{profile?.email}</p>
              </div>

              {/* Phone */}
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-gray-600 mb-1.5">
                  <Phone size={14} className="text-[#C9952A]" /> Phone Number
                </label>
                {editing ? (
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 9876543210"
                    className="input-field"
                  />
                ) : (
                  <p className="text-[#1a1a2e] font-medium bg-[#FAF7F2] rounded-xl px-4 py-3">
                    {profile?.phone || <span className="text-gray-400 italic text-sm">Not added</span>}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── Orders Tab ───────────────────────────────────── */}
        {activeTab === "orders" && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-[#E0D5C5]">
                <Package size={48} className="text-purple-200 mx-auto mb-3" />
                <h3 className="font-display text-xl text-gray-700 mb-1">No orders yet</h3>
                <p className="text-gray-400 text-sm">Start browsing our designs and place your first order.</p>
              </div>
            ) : (
              orders.map((order) => (
                <div key={order._id} className="bg-white rounded-2xl p-5 shadow-sm border border-[#E0D5C5] flex gap-4 items-start">
                  {/* Product image */}
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#FAF7F2] flex-shrink-0">
                    {order.productId?.images?.[0] ? (
                      <img src={order.productId.images[0]} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl">🧵</div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <h4 className="font-semibold text-[#1a1a2e]">{order.productId?.title || "Product"}</h4>
                      <StatusBadge status={order.status} />
                    </div>
                    <p className="text-sm text-secondary mt-0.5">{order.productId?.category}</p>
                    <div className="flex gap-4 mt-2 text-sm text-gray-500">
                      <span>Qty: <strong className="text-gray-800">{order.quantity}</strong></span>
                      <span>Total: <strong className="text-[#C9952A]">{fmt(order.totalPrice)}</strong></span>
                    </div>
                    {order.customDesign?.description && (
                      <p className="text-xs text-gray-400 mt-1.5 line-clamp-1">
                        📝 {order.customDesign.description}
                      </p>
                    )}
                    {order.adminNote && (
                      <p className="text-xs text-purple-600 mt-1 bg-[#FAF7F2] rounded-lg px-2 py-1">
                        Admin: {order.adminNote}
                      </p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ── Favorites Tab ────────────────────────────────── */}
        {activeTab === "favorites" && (
          <div>
            {favorites.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-[#E0D5C5]">
                <Heart size={48} className="text-purple-200 mx-auto mb-3" />
                <h3 className="font-display text-xl text-gray-700 mb-1">No favorites yet</h3>
                <p className="text-gray-400 text-sm">Heart designs to save them here for quick access.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {favorites.map((product) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    isFavorited={true}
                    onFavoriteToggle={() => handleRemoveFavorite(product._id)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
