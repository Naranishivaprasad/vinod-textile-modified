import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ShoppingBag, Mic, FileText, ArrowLeft,
  CheckCircle, Image as ImageIcon, X, Info, Loader2
} from "lucide-react";
import { productAPI, orderAPI, uploadAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";

const fmt = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

const calcPrice = (price, qty) => (qty > 500 ? price * qty * 0.9 : price * qty);

export default function CreateOrder() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [product, setProduct]     = useState(null);
  const [loading, setLoading]     = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [qty, setQty]               = useState(1);
  const [description, setDescription] = useState("");

  // Image state
  const [imagePreview, setImagePreview]     = useState("");
  const [uploadedImageUrl, setUploadedImageUrl] = useState("");
  const [uploadingImg, setUploadingImg]     = useState(false);

  // Audio state
  const [audioName, setAudioName]           = useState("");
  const [uploadedAudioUrl, setUploadedAudioUrl] = useState("");
  const [uploadingAud, setUploadingAud]     = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await productAPI.getOne(productId);
        setProduct(data.product);
      } catch {
        toast.error("Product not found.");
        navigate("/products");
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [productId]);

  // ── Auto-upload image as soon as user picks a file ──────────────────────────
  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Show local preview immediately
    setImagePreview(URL.createObjectURL(file));
    setUploadedImageUrl("");
    setUploadingImg(true);

    try {
      const fd = new FormData();
      fd.append("image", file);
      const { data } = await uploadAPI.image(fd);
      setUploadedImageUrl(data.url);
      toast.success("Reference image uploaded ✅");
    } catch (err) {
      toast.error(err.response?.data?.message || "Image upload failed. Please try again.");
      // Keep preview so user can retry
    } finally {
      setUploadingImg(false);
    }
  };

  // ── Auto-upload audio as soon as user picks a file ──────────────────────────
  const handleAudioChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setAudioName(file.name);
    setUploadedAudioUrl("");
    setUploadingAud(true);

    try {
      const fd = new FormData();
      fd.append("audio", file);
      const { data } = await uploadAPI.audio(fd);
      setUploadedAudioUrl(data.url);
      toast.success("Reference audio uploaded ✅");
    } catch (err) {
      toast.error(err.response?.data?.message || "Audio upload failed. Please try again.");
    } finally {
      setUploadingAud(false);
    }
  };

  const clearImage = () => {
    setImagePreview("");
    setUploadedImageUrl("");
  };

  const clearAudio = () => {
    setAudioName("");
    setUploadedAudioUrl("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (qty < 1) return toast.error("Quantity must be at least 1.");

    // Block submission if files are still uploading
    if (uploadingImg || uploadingAud) {
      return toast.error("Please wait — files are still uploading.");
    }

    setSubmitting(true);
    try {
      await orderAPI.create({
        productId,
        quantity: Number(qty),
        customDesign: {
          image:       uploadedImageUrl,
          audio:       uploadedAudioUrl,
          description,
        },
      });
      toast.success("Order placed successfully! 🎉");
      navigate("/profile?tab=orders");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to place order.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      <div className="skeleton h-12 w-48 rounded-xl mb-8" />
      <div className="space-y-4">{[...Array(5)].map((_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}</div>
    </div>
  );

  if (!product) return null;

  const total = calcPrice(product.pricePerUnit, Number(qty) || 0);
  const hasDiscount = Number(qty) > 500;

  return (
    <div className="min-h-screen bg-[#FAF7F2] page-enter">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">

        {/* Back */}
        <button onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm text-[#C9952A] font-medium hover:underline mb-8">
          <ArrowLeft size={16} /> Back
        </button>

        <h1 className="font-display text-3xl font-bold text-[#1a1a2e] mb-2">Place Order</h1>
        <p className="text-gray-500 mb-8">Fill in your order details for this design.</p>

        {/* Product summary */}
        <div className="bg-white rounded-2xl p-5 mb-6 flex gap-4 shadow-sm border border-[#E0D5C5]">
          <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#FAF7F2] flex-shrink-0">
            {product.images?.[0] ? (
              <img src={product.images[0]} alt={product.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-3xl">🧵</div>
            )}
          </div>
          <div>
            <h3 className="font-display font-semibold text-[#1a1a2e]">{product.title}</h3>
            <p className="text-sm text-gray-500 mt-0.5">{product.category}</p>
            <p className="text-[#C9952A] font-bold mt-1">{fmt(product.pricePerUnit)} / unit</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Quantity */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#E0D5C5]">
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Quantity <span className="text-red-400">*</span>
            </label>
            <input type="number" min={1} value={qty}
              onChange={(e) => setQty(e.target.value)}
              className="input-field text-lg font-semibold"
              placeholder="Enter quantity" required />

            <div className={`mt-3 rounded-xl px-4 py-3 flex items-start gap-2 text-sm ${hasDiscount ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"}`}>
              <Info size={15} className="flex-shrink-0 mt-0.5" />
              {hasDiscount
                ? `🎉 10% bulk discount applied! You save ${fmt(product.pricePerUnit * qty * 0.1)}`
                : `Tip: Order 500+ units to get a 10% bulk discount`}
            </div>

            <div className="mt-4 pt-4 border-t border-[#E0D5C5] flex justify-between items-center">
              <span className="text-gray-500 text-sm">Total Price</span>
              <div className="text-right">
                {hasDiscount && <p className="text-xs text-gray-400 line-through">{fmt(product.pricePerUnit * qty)}</p>}
                <p className="font-bold text-2xl text-[#C9952A]">{fmt(total)}</p>
              </div>
            </div>
          </div>

          {/* Custom Design */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#E0D5C5]">
            <h3 className="font-display font-semibold text-[#1a1a2e] mb-1">Custom Design <span className="text-sm font-normal text-gray-400">(Optional)</span></h3>
            <p className="text-sm text-gray-500 mb-5">Upload a reference image, audio note, or describe your requirements — all will be visible to the admin.</p>

            {/* ── Reference Image ───────────────────────────────────── */}
            <div className="mb-5">
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                <ImageIcon size={15} className="text-[#C9952A]" /> Reference Image
              </label>

              {imagePreview ? (
                <div className="relative w-full rounded-xl overflow-hidden border-2 border-[#E0D5C5]">
                  <img src={imagePreview} alt="Preview" className="w-full h-52 object-cover" />

                  {/* Uploading overlay */}
                  {uploadingImg && (
                    <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center gap-2">
                      <Loader2 size={28} className="text-white animate-spin" />
                      <p className="text-white text-sm font-medium">Uploading to server…</p>
                    </div>
                  )}

                  {/* Success badge */}
                  {uploadedImageUrl && !uploadingImg && (
                    <div className="absolute top-3 left-3 bg-green-500 text-white text-xs px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-md">
                      <CheckCircle size={12} /> Uploaded successfully
                    </div>
                  )}

                  {/* Failed badge */}
                  {!uploadedImageUrl && !uploadingImg && (
                    <div className="absolute top-3 left-3 bg-red-500 text-white text-xs px-3 py-1.5 rounded-full shadow-md">
                      ⚠ Upload failed — please remove and try again
                    </div>
                  )}

                  {/* Remove button */}
                  <button type="button" onClick={clearImage}
                    className="absolute top-3 right-3 w-8 h-8 bg-black/60 hover:bg-black/80 text-white rounded-full flex items-center justify-center transition-colors">
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center w-full h-36 border-2 border-dashed border-[#E0D5C5] rounded-xl cursor-pointer hover:border-[#C9952A] hover:bg-[#FAF7F2] transition-all group">
                  <div className="w-10 h-10 bg-[#C9952A]/10 rounded-xl flex items-center justify-center mb-2 group-hover:bg-[#C9952A]/20 transition-colors">
                    <ImageIcon size={20} className="text-[#C9952A]" />
                  </div>
                  <span className="text-sm font-medium text-gray-600">Click to upload reference image</span>
                  <span className="text-xs text-gray-400 mt-0.5">JPG, PNG, WEBP · Max 10MB · Auto-uploads on select</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                </label>
              )}
            </div>

            {/* ── Reference Audio ───────────────────────────────────── */}
            <div className="mb-5">
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                <Mic size={15} className="text-[#C9952A]" /> Reference Audio Note
              </label>

              {audioName ? (
                <div className={`flex items-center gap-3 rounded-xl px-4 py-3 border-2 transition-colors ${
                  uploadedAudioUrl ? "bg-green-50 border-green-200" :
                  uploadingAud ? "bg-[#FAF7F2] border-[#E0D5C5]" :
                  "bg-red-50 border-red-200"
                }`}>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    uploadedAudioUrl ? "bg-green-500" : uploadingAud ? "bg-[#C9952A]" : "bg-red-400"
                  }`}>
                    {uploadingAud
                      ? <Loader2 size={18} className="text-white animate-spin" />
                      : uploadedAudioUrl
                        ? <CheckCircle size={18} className="text-white" />
                        : <Mic size={18} className="text-white" />
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{audioName}</p>
                    <p className={`text-xs ${
                      uploadedAudioUrl ? "text-green-600" :
                      uploadingAud ? "text-[#C9952A]" : "text-red-500"
                    }`}>
                      {uploadingAud ? "Uploading to server…" :
                       uploadedAudioUrl ? "Uploaded successfully ✅" :
                       "⚠ Upload failed — remove and try again"}
                    </p>
                  </div>
                  <button type="button" onClick={clearAudio}
                    className="text-gray-400 hover:text-red-400 flex-shrink-0">
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <label className="flex items-center gap-3 border-2 border-dashed border-[#E0D5C5] rounded-xl px-4 py-3 cursor-pointer hover:border-[#C9952A] hover:bg-[#FAF7F2] transition-all group">
                  <div className="w-10 h-10 bg-[#C9952A]/10 rounded-xl flex items-center justify-center group-hover:bg-[#C9952A]/20 transition-colors flex-shrink-0">
                    <Mic size={18} className="text-[#C9952A]" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Click to upload audio note</p>
                    <p className="text-xs text-gray-400 mt-0.5">MP3, WAV, M4A · Max 20MB · Auto-uploads on select</p>
                  </div>
                  <input type="file" accept="audio/*" className="hidden" onChange={handleAudioChange} />
                </label>
              )}
            </div>

            {/* ── Design Description ────────────────────────────────── */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                <FileText size={15} className="text-[#C9952A]" /> Design Description
              </label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)}
                rows={4}
                placeholder="Describe your custom design requirements — colors, patterns, sizes, fabric type, event theme…"
                className="input-field resize-none" />
            </div>
          </div>

          {/* User Details */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#E0D5C5]">
            <h3 className="font-display font-semibold text-[#1a1a2e] mb-3">Your Details</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-400">Name</p>
                <p className="font-medium text-gray-800">{user?.name}</p>
              </div>
              <div>
                <p className="text-gray-400">Email</p>
                <p className="font-medium text-gray-800">{user?.email}</p>
              </div>
              {user?.phone && (
                <div>
                  <p className="text-gray-400">Phone</p>
                  <p className="font-medium text-gray-800">{user.phone}</p>
                </div>
              )}
            </div>
          </div>

          {/* Submit */}
          <button type="submit"
            disabled={submitting || uploadingImg || uploadingAud}
            className="btn-primary w-full flex items-center justify-center gap-2 text-base py-4 disabled:opacity-60 disabled:cursor-not-allowed">
            {submitting ? (
              <><Loader2 size={18} className="animate-spin" /> Placing Order…</>
            ) : (uploadingImg || uploadingAud) ? (
              <><Loader2 size={18} className="animate-spin" /> Uploading files…</>
            ) : (
              <><ShoppingBag size={18} /> Confirm Order · {fmt(total)}</>
            )}
          </button>

        </form>
      </div>
    </div>
  );
}
