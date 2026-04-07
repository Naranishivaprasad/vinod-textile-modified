import { useState } from "react";
import { Link } from "react-router-dom";
import { Heart, ShoppingBag, Star, Sparkles, Clock } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { userAPI } from "../../services/api";
import toast from "react-hot-toast";

const fmt = (n) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export default function ProductCard({ product, isFavorited = false, onFavoriteToggle }) {
  const { user } = useAuth();
  const [favorited, setFavorited] = useState(isFavorited);
  const [loading, setLoading] = useState(false);

  const handleFavorite = async (e) => {
    e.preventDefault();
    if (!user) return toast.error("Please login to save favorites.");
    setLoading(true);
    try {
      if (favorited) {
        await userAPI.removeFavorite(product._id);
        setFavorited(false);
        toast.success("Removed from favorites.");
      } else {
        await userAPI.addFavorite(product._id);
        setFavorited(true);
        toast.success("Added to favorites! ❤️");
      }
      onFavoriteToggle?.();
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card group bg-white">
      {/* Image */}
      <div className="relative overflow-hidden h-52 bg-[#F0EBE1]">
        {product.images?.[0] ? (
          <img src={product.images[0]} alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl opacity-20">🧵</div>
        )}

        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-1.5">
          {product.isNew && (
            <span className="badge-new flex items-center gap-1 text-[10px]"><Sparkles size={9} /> New</span>
          )}
          {product.isPopular && (
            <span className="badge-popular flex items-center gap-1 text-[10px]"><Star size={9} /> Popular</span>
          )}
        </div>

        {/* Favorite */}
        <button onClick={handleFavorite} disabled={loading}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all shadow-md ${
            favorited ? "bg-red-500 text-white scale-110" : "bg-white text-gray-400 hover:text-red-500 hover:scale-110"
          }`}>
          <Heart size={14} className={favorited ? "fill-current" : ""} />
        </button>

        {/* Category */}
        <div className="absolute bottom-3 left-3">
          <span className="bg-black/50 backdrop-blur-sm text-white text-[10px] font-medium px-2.5 py-1 rounded-lg">
            {product.category}
          </span>
        </div>

        {/* Delivery days */}
        {product.deliveryDays && (
          <div className="absolute bottom-3 right-3">
            <span className="bg-[#C9952A] text-white text-[10px] font-semibold px-2 py-1 rounded-lg flex items-center gap-1">
              <Clock size={9} /> {product.deliveryDays}d
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-display font-semibold text-[#1a1a2e] text-base mb-1 line-clamp-1">{product.title}</h3>
        {product.description && (
          <p className="text-xs text-[#6B6B6B] line-clamp-2 mb-3">{product.description}</p>
        )}
        {product.deliveryDays && (
          <p className="text-xs text-[#6B6B6B] flex items-center gap-1 mb-2">
            <Clock size={11} className="text-[#C9952A]" /> Ready in {product.deliveryDays} working day{product.deliveryDays > 1 ? "s" : ""}
          </p>
        )}

        <div className="flex items-center justify-between mt-auto pt-2 border-t border-[#F0EBE1]">
          <div>
            <span className="text-[10px] text-[#6B6B6B]">Per unit</span>
            <p className="font-bold text-[#C9952A] text-lg leading-tight">{fmt(product.pricePerUnit)}</p>
          </div>
          <Link to={user ? `/order/${product._id}` : "/login"}
            className="flex items-center gap-1.5 hover:opacity-80 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-all duration-200 active:scale-95" style={{ background: "linear-gradient(135deg, #1a1a2e, #0f3460)" }}>
            <ShoppingBag size={13} /> Order
          </Link>
        </div>
      </div>
    </div>
  );
}
