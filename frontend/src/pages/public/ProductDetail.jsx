import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ShoppingBag, Heart, Star, Sparkles, ArrowLeft, Tag, Package } from "lucide-react";
import { productAPI, userAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";

const fmt = (n) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [favorited, setFavorited] = useState(false);
  const [activeImg, setActiveImg] = useState(0);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await productAPI.getOne(id);
        setProduct(data.product);
        setLoading(false);
      } catch {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  const toggleFavorite = async () => {
    if (!user) return toast.error("Please login to save favorites.");
    try {
      if (favorited) {
        await userAPI.removeFavorite(id);
        setFavorited(false);
        toast.success("Removed from favorites.");
      } else {
        await userAPI.addFavorite(id);
        setFavorited(true);
        toast.success("Added to favorites! ❤️");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Error.");
    }
  };

  if (loading) return (
    <div className="max-w-5xl mx-auto px-4 py-12 grid grid-cols-1 lg:grid-cols-2 gap-10">
      <div className="skeleton rounded-2xl h-96" />
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => <div key={i} className="skeleton h-6 rounded w-full" />)}
      </div>
    </div>
  );

  if (!product) return (
    <div className="text-center py-20">
      <p className="text-gray-500">Product not found.</p>
      <Link to="/products" className="btn-primary mt-4 inline-block">Browse Designs</Link>
    </div>
  );

  const discount500 = product.pricePerUnit * 500 * 0.1;

  return (
    <div className="min-h-screen page-enter">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Back */}
        <Link to="/products" className="inline-flex items-center gap-2 text-sm text-[#C9952A] font-medium hover:underline mb-8">
          <ArrowLeft size={16} /> Back to designs
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Images */}
          <div>
            <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-purple-100 to-purple-50 h-96 mb-3">
              {product.images?.[activeImg] ? (
                <img src={product.images[activeImg]} alt={product.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-7xl opacity-20">🧵</div>
              )}
            </div>
            {product.images?.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${i === activeImg ? "border-primary" : "border-transparent"}`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            <div className="flex gap-2 mb-3">
              {product.isNew && <span className="badge-new flex items-center gap-1"><Sparkles size={10} /> New</span>}
              {product.isPopular && <span className="badge-popular flex items-center gap-1"><Star size={10} /> Popular</span>}
            </div>

            <h1 className="font-display text-3xl font-bold text-gray-900 mb-2">{product.title}</h1>

            <div className="flex items-center gap-2 mb-4">
              <Tag size={14} className="text-secondary" />
              <span className="text-sm text-secondary font-medium">{product.category}</span>
            </div>

            {product.description && (
              <p className="text-gray-600 mb-6 leading-relaxed">{product.description}</p>
            )}

            {/* Pricing */}
            <div className="bg-[#FAF7F2] rounded-2xl p-5 mb-6 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Price per unit</span>
                <span className="font-bold text-2xl text-[#C9952A]">{fmt(product.pricePerUnit)}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-500 flex items-center gap-1"><Package size={13} /> 100 units</span>
                <span className="font-semibold text-gray-800">{fmt(product.pricePerUnit * 100)}</span>
              </div>
              <div className="flex justify-between items-center text-sm bg-green-50 px-3 py-2 rounded-xl">
                <span className="text-green-700 font-medium">500+ units (10% off)</span>
                <span className="font-bold text-green-700">Save {fmt(discount500)}+</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <Link
                to={user ? `/order/${product._id}` : "/login"}
                className="flex-1 btn-primary flex items-center justify-center gap-2 text-base"
              >
                <ShoppingBag size={18} />
                {user ? "Place Order" : "Login to Order"}
              </Link>
              <button
                onClick={toggleFavorite}
                className={`w-14 h-14 rounded-xl border-2 flex items-center justify-center transition-all ${
                  favorited ? "bg-red-500 border-red-500 text-white" : "border-[#E0D5C5] text-gray-400 hover:border-red-400 hover:text-red-400"
                }`}
              >
                <Heart size={20} className={favorited ? "fill-current" : ""} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
