import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  Plus, Edit2, Trash2, Star, Sparkles, X,
  Clock, Tag, IndianRupee, AlignLeft, Image as ImageIcon, CheckCircle, Upload
} from "lucide-react";
import { productAPI, uploadAPI } from "../../services/api";
import toast from "react-hot-toast";

const CATEGORIES = ["Stage","Ceiling","Hall","Chair Cover","Table Cover","Pillar","Backdrop","Sash & Ribbon","Other"];

const EMPTY = {
  title: "", category: "Stage", description: "",
  pricePerUnit: "", deliveryDays: "7",
  isPopular: false, isNew: false, images: [], imageFile: null, imagePreview: "",
};

const fmt = (n) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

function ProductModal({ editProduct, onClose, onSaved }) {
  const [form, setForm] = useState(
    editProduct
      ? { ...EMPTY, ...editProduct, pricePerUnit: String(editProduct.pricePerUnit),
          deliveryDays: String(editProduct.deliveryDays || 7),
          imagePreview: editProduct.images?.[0] || "", imageFile: null }
      : EMPTY
  );
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    set("imageFile", file);
    set("imagePreview", URL.createObjectURL(file));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (!file || !file.type.startsWith("image/")) return;
    set("imageFile", file);
    set("imagePreview", URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.pricePerUnit) return toast.error("Title and price are required.");
    setSaving(true);
    try {
      let imageUrl = form.imagePreview && !form.imageFile ? form.imagePreview : "";

      // Upload image if new file selected
      if (form.imageFile) {
        setUploading(true);
        try {
          const fd = new FormData();
          fd.append("image", form.imageFile);
          const { data } = await uploadAPI.image(fd);
          imageUrl = data.url;
        } catch (err) {
          toast.error(err.response?.data?.message || err.message || "Image upload failed.");
          setSaving(false);
          setUploading(false);
          return;
        }
        setUploading(false);
      }

      const payload = {
        title: form.title, category: form.category, description: form.description,
        pricePerUnit: Number(form.pricePerUnit),
        deliveryDays: Number(form.deliveryDays) || 7,
        isPopular: form.isPopular, isNew: form.isNew,
        images: imageUrl ? [imageUrl] : form.images,
      };
      if (editProduct) {
        await productAPI.update(editProduct._id, payload);
        toast.success("Design updated! ✅");
      } else {
        await productAPI.create(payload);
        toast.success("Design created! 🎉");
      }
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Save failed.");
    } finally { setSaving(false); }
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)" }}>
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg flex flex-col"
        style={{ maxHeight: "90vh" }}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#F0EBE1] flex-shrink-0">
          <h2 className="font-display font-bold text-xl text-[#1a1a2e]">
            {editProduct ? "Edit Design" : "Add New Design"}
          </h2>
          <button onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-[#F0EBE1] transition-colors text-[#6B6B6B]">
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto flex-1 px-6 py-5">
          <form id="product-form" onSubmit={handleSubmit} className="space-y-4">

            {/* Image Upload */}
            <div>
              <label className="block text-xs font-semibold text-[#6B6B6B] uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <ImageIcon size={13} className="text-[#C9952A]" /> Product Image
              </label>

              {/* Drop Zone */}
              <div
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
                onClick={() => document.getElementById("img-upload-input").click()}
                className={`relative border-2 border-dashed rounded-2xl cursor-pointer transition-all group
                  ${form.imagePreview
                    ? "border-[#C9952A]/50 bg-[#FAF7F2]"
                    : "border-[#E0D5C5] hover:border-[#C9952A] bg-[#FAF7F2] hover:bg-[#F0EBE1]"
                  }`}
                style={{ minHeight: form.imagePreview ? "0" : "130px" }}
              >
                {form.imagePreview ? (
                  <div className="relative rounded-xl overflow-hidden h-44">
                    <img src={form.imagePreview} alt="Preview"
                      className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <div className="text-white text-sm font-semibold flex items-center gap-2">
                        <Upload size={16} /> Change Image
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); set("imageFile", null); set("imagePreview", ""); }}
                      className="absolute top-2 right-2 w-7 h-7 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center transition-colors z-10"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
                    <div className="w-12 h-12 bg-[#C9952A]/10 rounded-xl flex items-center justify-center mb-3 group-hover:bg-[#C9952A]/20 transition-colors">
                      <Upload size={22} className="text-[#C9952A]" />
                    </div>
                    <p className="text-sm font-semibold text-[#1a1a2e]">Click or drag & drop</p>
                    <p className="text-xs text-[#6B6B6B] mt-1">PNG, JPG, WEBP up to 10MB</p>
                  </div>
                )}
              </div>
              <input
                id="img-upload-input"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageChange}
              />
            </div>

            {/* Title */}
            <div>
              <label className="block text-xs font-semibold text-[#6B6B6B] uppercase tracking-wider mb-1.5">Title *</label>
              <input value={form.title} onChange={e => set("title", e.target.value)}
                placeholder="Royal Wedding Stage" required className="input-field text-sm" />
            </div>

            {/* Category + Price row */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#6B6B6B] uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <Tag size={11} className="text-[#C9952A]" /> Category *
                </label>
                <select value={form.category} onChange={e => set("category", e.target.value)} className="input-field text-sm">
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B6B6B] uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <IndianRupee size={11} className="text-[#C9952A]" /> Price/Unit *
                </label>
                <input type="number" min={0} value={form.pricePerUnit}
                  onChange={e => set("pricePerUnit", e.target.value)}
                  placeholder="50" required className="input-field text-sm" />
              </div>
            </div>

            {/* Delivery Days */}
            <div>
              <label className="block text-xs font-semibold text-[#6B6B6B] uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <Clock size={13} className="text-[#C9952A]" /> Delivery / Production Days
              </label>
              <input type="number" min={1} value={form.deliveryDays}
                onChange={e => set("deliveryDays", e.target.value)}
                placeholder="7" className="input-field text-sm" />
              <p className="text-xs text-[#6B6B6B] mt-1">How many working days to produce this design.</p>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-[#6B6B6B] uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <AlignLeft size={11} className="text-[#C9952A]" /> Description
              </label>
              <textarea rows={3} value={form.description} onChange={e => set("description", e.target.value)}
                placeholder="Describe the fabric design, colors, usage..."
                className="input-field resize-none text-sm" />
            </div>

            {/* Flags */}
            <div className="flex gap-4 pt-1">
              <label className="flex items-center gap-2.5 cursor-pointer select-none group">
                <div onClick={() => set("isPopular", !form.isPopular)}
                  className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all cursor-pointer ${form.isPopular ? "bg-[#1a1a2e] border-[#1a1a2e]" : "border-[#E0D5C5] hover:border-[#C9952A]"}`}>
                  {form.isPopular && <CheckCircle size={13} className="text-white" />}
                </div>
                <Star size={14} className="text-[#C9952A]" />
                <span className="text-sm text-[#1a1a2e]">Mark as Popular</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer select-none group">
                <div onClick={() => set("isNew", !form.isNew)}
                  className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all cursor-pointer ${form.isNew ? "bg-[#C9952A] border-[#C9952A]" : "border-[#E0D5C5] hover:border-[#C9952A]"}`}>
                  {form.isNew && <CheckCircle size={13} className="text-white" />}
                </div>
                <Sparkles size={14} className="text-[#C9952A]" />
                <span className="text-sm text-[#1a1a2e]">Mark as New</span>
              </label>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#F0EBE1] flex-shrink-0 flex gap-3">
          <button onClick={onClose} className="flex-1 py-3 rounded-xl border border-[#E0D5C5] text-sm font-medium text-[#6B6B6B] hover:bg-[#F0EBE1] transition-colors">
            Cancel
          </button>
          <button type="submit" form="product-form" disabled={saving || uploading}
            className="flex-1 btn-primary flex items-center justify-center gap-2 py-3">
            {(saving || uploading)
              ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              : <CheckCircle size={15} />}
            {uploading ? "Uploading…" : saving ? "Saving…" : editProduct ? "Save Changes" : "Create Design"}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

// ── Main Page ────────────────────────────────────────────────────────────────
export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const { data } = await productAPI.getAll();
      setProducts(data.products);
    } catch { toast.error("Failed to load designs."); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this design permanently?")) return;
    try {
      await productAPI.delete(id);
      toast.success("Design deleted.");
      setProducts(prev => prev.filter(p => p._id !== id));
    } catch { toast.error("Delete failed."); }
  };

  const toggleFlag = async (product, flag) => {
    try {
      const { data } = await productAPI.update(product._id, { [flag]: !product[flag] });
      setProducts(prev => prev.map(p => p._id === product._id ? data.product : p));
    } catch { toast.error("Update failed."); }
  };

  return (
    <div className="space-y-6 page-enter">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#1a1a2e]">Design Management</h1>
          <p className="text-[#6B6B6B] mt-1 text-sm">{products.length} design{products.length !== 1 ? "s" : ""}</p>
        </div>
        <button onClick={() => setModal("create")} className="btn-primary flex items-center gap-2">
          <Plus size={17} /> Add Design
        </button>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {[...Array(8)].map((_, i) => <div key={i} className="skeleton h-64 rounded-2xl" />)}
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-2xl p-16 text-center border border-[#E0D5C5]">
          <p className="text-[#6B6B6B] mb-4">No designs yet.</p>
          <button onClick={() => setModal("create")} className="btn-primary inline-flex items-center gap-2">
            <Plus size={17} /> Add First Design
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {products.map(product => (
            <div key={product._id} className="bg-white rounded-2xl border border-[#E0D5C5] overflow-hidden hover:shadow-lg transition-all">
              {/* Image */}
              <div className="relative h-40 bg-[#F0EBE1]">
                {product.images?.[0]
                  ? <img src={product.images[0]} alt={product.title} className="w-full h-full object-cover" />
                  : <div className="w-full h-full flex items-center justify-center text-4xl opacity-20">🧵</div>}
                <div className="absolute top-2 left-2 flex gap-1">
                  {product.isNew && <span className="badge-new text-[10px]">New</span>}
                  {product.isPopular && <span className="badge-popular text-[10px]">Popular</span>}
                </div>
                {product.deliveryDays && (
                  <div className="absolute bottom-2 right-2">
                    <span className="bg-[#C9952A] text-white text-[10px] font-semibold px-2 py-0.5 rounded-lg flex items-center gap-1">
                      <Clock size={9} /> {product.deliveryDays}d
                    </span>
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="p-4">
                <h3 className="font-display font-semibold text-[#1a1a2e] mb-0.5 line-clamp-1">{product.title}</h3>
                <p className="text-xs text-[#6B6B6B] mb-1">{product.category}</p>
                <p className="text-[#C9952A] font-bold text-sm">{fmt(product.pricePerUnit)}<span className="text-xs text-[#6B6B6B] font-normal"> / unit</span></p>

                {/* Flags */}
                <div className="flex gap-1.5 mt-3">
                  <button onClick={() => toggleFlag(product, "isPopular")}
                    className={`flex items-center gap-1 text-[10px] px-2 py-1 rounded-lg border transition-all ${product.isPopular ? "bg-[#1a1a2e] border-[#1a1a2e] text-white" : "border-[#E0D5C5] text-[#6B6B6B] hover:border-[#C9952A]"}`}>
                    <Star size={9} className={product.isPopular ? "fill-current" : ""} /> Popular
                  </button>
                  <button onClick={() => toggleFlag(product, "isNew")}
                    className={`flex items-center gap-1 text-[10px] px-2 py-1 rounded-lg border transition-all ${product.isNew ? "bg-[#C9952A] border-[#C9952A] text-white" : "border-[#E0D5C5] text-[#6B6B6B] hover:border-[#C9952A]"}`}>
                    <Sparkles size={9} /> New
                  </button>
                </div>

                {/* Actions */}
                <div className="flex gap-2 mt-3">
                  <button onClick={() => setModal(product)}
                    className="flex-1 flex items-center justify-center gap-1.5 bg-[#F0EBE1] hover:bg-[#E0D5C5] text-[#1a1a2e] text-xs font-semibold py-2 rounded-xl transition-colors">
                    <Edit2 size={12} /> Edit
                  </button>
                  <button onClick={() => handleDelete(product._id)}
                    className="flex items-center justify-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-500 text-xs font-semibold py-2 px-3 rounded-xl transition-colors">
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <ProductModal
          editProduct={modal === "create" ? null : modal}
          onClose={() => setModal(null)}
          onSaved={fetchProducts}
        />
      )}
    </div>
  );
}
