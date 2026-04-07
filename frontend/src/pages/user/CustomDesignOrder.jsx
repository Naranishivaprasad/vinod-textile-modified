import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, Loader2, CheckCircle, X, ImagePlus,
  FileText, Mic, ShoppingBag, Sparkles, Info,
  PlusCircle, IndianRupee, Palette
} from "lucide-react";
import { orderAPI, uploadAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";

const fmt = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

// ── Single image upload card ─────────────────────────────────────────────────
function ImageCard({ index, item, onRemove }) {
  return (
    <div className="relative rounded-2xl overflow-hidden border-2 border-[#E0D5C5] group aspect-square bg-[#FAF7F2]">
      <img src={item.preview} alt={`Design ${index + 1}`} className="w-full h-full object-cover" />

      {/* uploading overlay */}
      {item.status === "uploading" && (
        <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center gap-2">
          <Loader2 size={24} className="text-white animate-spin" />
          <p className="text-white text-xs font-medium">Uploading…</p>
        </div>
      )}

      {/* status badge */}
      {item.status === "done" && (
        <div className="absolute top-2 left-2 bg-green-500 text-white text-[10px] px-2 py-1 rounded-full flex items-center gap-1 shadow">
          <CheckCircle size={10} /> Uploaded
        </div>
      )}
      {item.status === "error" && (
        <div className="absolute top-2 left-2 bg-red-500 text-white text-[10px] px-2 py-1 rounded-full shadow">
          ⚠ Failed
        </div>
      )}

      {/* remove */}
      <button
        type="button"
        onClick={() => onRemove(index)}
        className="absolute top-2 right-2 w-7 h-7 bg-black/60 hover:bg-red-500 text-white rounded-full flex items-center justify-center transition-colors opacity-0 group-hover:opacity-100"
      >
        <X size={13} />
      </button>
    </div>
  );
}

export default function CustomDesignOrder() {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Design images (user's own design photos)
  const [designImages, setDesignImages] = useState([]); // [{preview, url, status}]

  // Audio
  const [audioName, setAudioName]         = useState("");
  const [uploadedAudioUrl, setUploadedAudioUrl] = useState("");
  const [uploadingAud, setUploadingAud]   = useState(false);

  // Form fields
  const [description, setDescription]     = useState("");
  const [fabricType, setFabricType]       = useState("");
  const [colorPreference, setColorPreference] = useState("");
  const [eventType, setEventType]         = useState("");
  const [qty, setQty]                     = useState(1);
  const [budget, setBudget]               = useState("");

  const [submitting, setSubmitting]       = useState(false);

  // ── Add design images (up to 5) ───────────────────────────────────────────
  const handleImagesChange = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    const remaining = 5 - designImages.length;
    const toProcess = files.slice(0, remaining);

    if (files.length > remaining) {
      toast.error(`You can upload up to 5 images. ${remaining} slot(s) remaining.`);
    }

    // Add placeholders immediately so user sees previews
    const newItems = toProcess.map((file) => ({
      preview: URL.createObjectURL(file),
      url: "",
      status: "uploading",
    }));
    setDesignImages((prev) => [...prev, ...newItems]);

    // Upload each file
    const startIndex = designImages.length;
    await Promise.all(
      toProcess.map(async (file, i) => {
        try {
          const fd = new FormData();
          fd.append("image", file);
          const { data } = await uploadAPI.image(fd);
          setDesignImages((prev) => {
            const updated = [...prev];
            updated[startIndex + i] = {
              ...updated[startIndex + i],
              url: data.url,
              status: "done",
            };
            return updated;
          });
        } catch (err) {
          setDesignImages((prev) => {
            const updated = [...prev];
            updated[startIndex + i] = {
              ...updated[startIndex + i],
              status: "error",
            };
            return updated;
          });
          toast.error(`Image ${i + 1} upload failed: ${err.response?.data?.message || "Try again"}`);
        }
      })
    );
  };

  const removeImage = (index) => {
    setDesignImages((prev) => prev.filter((_, i) => i !== index));
  };

  // ── Audio ─────────────────────────────────────────────────────────────────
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
      toast.success("Audio note uploaded ✅");
    } catch (err) {
      toast.error(err.response?.data?.message || "Audio upload failed.");
    } finally {
      setUploadingAud(false);
    }
  };

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!description.trim()) return toast.error("Please describe your design requirement.");
    if (qty < 1) return toast.error("Quantity must be at least 1.");

    const isUploading = designImages.some((img) => img.status === "uploading") || uploadingAud;
    if (isUploading) return toast.error("Please wait — files are still uploading.");

    const failedImages = designImages.filter((img) => img.status === "error");
    if (failedImages.length > 0) {
      return toast.error("Some images failed to upload. Please remove them and try again.");
    }

    setSubmitting(true);
    try {
      // Build a rich description that includes all the extra fields
      const fullDescription = [
        description,
        fabricType      && `Fabric Type: ${fabricType}`,
        colorPreference && `Color Preference: ${colorPreference}`,
        eventType       && `Event Type: ${eventType}`,
        budget          && `Budget: ₹${budget} per unit`,
      ].filter(Boolean).join("\n");

      // Use the first uploaded image as the primary customDesign.image,
      // and put all image URLs in the description for admin visibility
      const imageUrls = designImages.filter((img) => img.url).map((img) => img.url);
      const allImagesNote = imageUrls.length > 1
        ? `\n\nAll Design Images (${imageUrls.length}):\n${imageUrls.join("\n")}`
        : "";

      await orderAPI.createCustom({
        quantity: Number(qty),
        customDesign: {
          image:       imageUrls[0] || "",
          images:      imageUrls,
          audio:       uploadedAudioUrl,
          description: fullDescription + allImagesNote,
        },
      });

      toast.success("Custom design order placed! 🎉 Admin will review and contact you.");
      navigate("/profile?tab=orders");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to place order.");
    } finally {
      setSubmitting(false);
    }
  };

  const isUploading = designImages.some((i) => i.status === "uploading") || uploadingAud;
  const uploadedCount = designImages.filter((i) => i.status === "done").length;

  return (
    <div className="min-h-screen bg-[#FAF7F2] page-enter">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">

        {/* Back */}
        <button onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm text-[#C9952A] font-medium hover:underline mb-8">
          <ArrowLeft size={16} /> Back
        </button>

        {/* Hero header */}
        <div className="rounded-3xl p-8 mb-8 relative overflow-hidden text-white"
          style={{ background: "linear-gradient(135deg, #1a1a2e 0%, #0f3460 100%)" }}>
          <div className="absolute top-0 right-0 w-48 h-48 rounded-full opacity-10"
            style={{ background: "radial-gradient(circle, #C9952A, transparent)", transform: "translate(30%, -30%)" }} />
          <div className="flex items-start gap-4 relative">
            <div className="w-14 h-14 bg-[#C9952A] rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-[#C9952A]/30">
              <Palette size={26} className="text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Sparkles size={13} className="text-[#E8B84B]" />
                <span className="text-[#E8B84B] text-xs font-semibold tracking-widest uppercase">Custom Order</span>
              </div>
              <h1 className="font-display text-3xl font-bold leading-tight">Send Your Own Design</h1>
              <p className="text-white/60 text-sm mt-1 max-w-md">
                Upload your design images, describe what you need made, and our team will review it and get back to you with pricing.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* ── Design Images ─────────────────────────────────────── */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#E0D5C5]">
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-display font-semibold text-[#1a1a2e] flex items-center gap-2">
                <ImagePlus size={18} className="text-[#C9952A]" /> Your Design Images
              </h3>
              <span className="text-xs text-gray-400">{designImages.length}/5 images</span>
            </div>
            <p className="text-sm text-gray-500 mb-4">Upload photos of the design you want us to make — sketches, references, existing pieces, or inspiration images.</p>

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {/* Existing images */}
              {designImages.map((item, i) => (
                <ImageCard key={i} index={i} item={item} onRemove={removeImage} />
              ))}

              {/* Add more button */}
              {designImages.length < 5 && (
                <label className="aspect-square rounded-2xl border-2 border-dashed border-[#E0D5C5] hover:border-[#C9952A] hover:bg-[#FAF7F2] transition-all cursor-pointer flex flex-col items-center justify-center gap-1 group">
                  <div className="w-10 h-10 bg-[#C9952A]/10 rounded-xl flex items-center justify-center group-hover:bg-[#C9952A]/20 transition-colors">
                    <PlusCircle size={20} className="text-[#C9952A]" />
                  </div>
                  <span className="text-xs text-gray-500 font-medium">Add Image</span>
                  <input type="file" accept="image/*" multiple className="hidden" onChange={handleImagesChange} />
                </label>
              )}
            </div>

            {uploadedCount > 0 && (
              <p className="text-xs text-green-600 mt-3 flex items-center gap-1">
                <CheckCircle size={12} /> {uploadedCount} image{uploadedCount > 1 ? "s" : ""} uploaded successfully
              </p>
            )}
          </div>

          {/* ── Design Requirements ───────────────────────────────── */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#E0D5C5] space-y-4">
            <h3 className="font-display font-semibold text-[#1a1a2e] flex items-center gap-2">
              <FileText size={18} className="text-[#C9952A]" /> Design Requirements
            </h3>

            {/* Description - required */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Describe Your Design <span className="text-red-400">*</span>
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                required
                placeholder="E.g. I want a royal blue velvet stage backdrop with golden embroidery borders, 20ft wide × 12ft tall, for a wedding mandap…"
                className="input-field resize-none"
              />
            </div>

            {/* Grid of optional fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Fabric Type</label>
                <input
                  value={fabricType}
                  onChange={(e) => setFabricType(e.target.value)}
                  placeholder="e.g. Velvet, Satin, Organza…"
                  className="input-field text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Color Preference</label>
                <input
                  value={colorPreference}
                  onChange={(e) => setColorPreference(e.target.value)}
                  placeholder="e.g. Royal Blue & Gold, Ivory & Pink…"
                  className="input-field text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Event Type</label>
                <input
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  placeholder="e.g. Wedding, Corporate, Birthday…"
                  className="input-field text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                  <IndianRupee size={13} className="text-[#C9952A]" /> Budget (per unit, ₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder="e.g. 500"
                  className="input-field text-sm"
                />
              </div>
            </div>
          </div>

          {/* ── Audio Note ────────────────────────────────────────── */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#E0D5C5]">
            <h3 className="font-display font-semibold text-[#1a1a2e] mb-1 flex items-center gap-2">
              <Mic size={18} className="text-[#C9952A]" /> Voice Note <span className="text-sm font-normal text-gray-400 ml-1">(Optional)</span>
            </h3>
            <p className="text-sm text-gray-500 mb-4">Record or upload a voice note to explain your requirements in detail.</p>

            {audioName ? (
              <div className={`flex items-center gap-3 rounded-xl px-4 py-3 border-2 ${
                uploadedAudioUrl ? "bg-green-50 border-green-200" :
                uploadingAud    ? "bg-[#FAF7F2] border-[#E0D5C5]" :
                "bg-red-50 border-red-200"
              }`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  uploadedAudioUrl ? "bg-green-500" : uploadingAud ? "bg-[#C9952A]" : "bg-red-400"
                }`}>
                  {uploadingAud
                    ? <Loader2 size={18} className="text-white animate-spin" />
                    : uploadedAudioUrl
                      ? <CheckCircle size={18} className="text-white" />
                      : <Mic size={18} className="text-white" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{audioName}</p>
                  <p className={`text-xs ${uploadedAudioUrl ? "text-green-600" : uploadingAud ? "text-[#C9952A]" : "text-red-500"}`}>
                    {uploadingAud ? "Uploading…" : uploadedAudioUrl ? "Uploaded successfully ✅" : "⚠ Upload failed"}
                  </p>
                </div>
                <button type="button" onClick={() => { setAudioName(""); setUploadedAudioUrl(""); }}
                  className="text-gray-400 hover:text-red-400"><X size={16} /></button>
              </div>
            ) : (
              <label className="flex items-center gap-3 border-2 border-dashed border-[#E0D5C5] rounded-xl px-4 py-3 cursor-pointer hover:border-[#C9952A] hover:bg-[#FAF7F2] transition-all group">
                <div className="w-10 h-10 bg-[#C9952A]/10 rounded-xl flex items-center justify-center group-hover:bg-[#C9952A]/20 transition-colors flex-shrink-0">
                  <Mic size={18} className="text-[#C9952A]" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Click to upload voice note</p>
                  <p className="text-xs text-gray-400 mt-0.5">MP3, WAV, M4A · Max 20MB</p>
                </div>
                <input type="file" accept="audio/*" className="hidden" onChange={handleAudioChange} />
              </label>
            )}
          </div>

          {/* ── Quantity ──────────────────────────────────────────── */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#E0D5C5]">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Quantity Required <span className="text-red-400">*</span>
            </label>
            <input type="number" min={1} value={qty}
              onChange={(e) => setQty(e.target.value)}
              required placeholder="Enter quantity"
              className="input-field text-lg font-semibold" />
            <div className="mt-3 bg-amber-50 text-amber-700 rounded-xl px-4 py-3 flex items-start gap-2 text-sm">
              <Info size={15} className="flex-shrink-0 mt-0.5" />
              Pricing will be confirmed by our team after reviewing your design. You'll be contacted within 24 hours.
            </div>
          </div>

          {/* ── User Details ──────────────────────────────────────── */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#E0D5C5]">
            <h3 className="font-display font-semibold text-[#1a1a2e] mb-3">Your Contact Details</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><p className="text-gray-400 text-xs">Name</p><p className="font-medium text-gray-800">{user?.name}</p></div>
              <div><p className="text-gray-400 text-xs">Email</p><p className="font-medium text-gray-800">{user?.email}</p></div>
              {user?.phone && <div><p className="text-gray-400 text-xs">Phone</p><p className="font-medium text-gray-800">{user.phone}</p></div>}
            </div>
          </div>

          {/* ── Submit ────────────────────────────────────────────── */}
          <button type="submit"
            disabled={submitting || isUploading}
            className="btn-primary w-full flex items-center justify-center gap-2 text-base py-4 disabled:opacity-60 disabled:cursor-not-allowed">
            {submitting ? (
              <><Loader2 size={18} className="animate-spin" /> Submitting Order…</>
            ) : isUploading ? (
              <><Loader2 size={18} className="animate-spin" /> Uploading files…</>
            ) : (
              <><ShoppingBag size={18} /> Submit Custom Design Order</>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
