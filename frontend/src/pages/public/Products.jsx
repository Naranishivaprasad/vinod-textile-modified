import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, X } from "lucide-react";
import { productAPI } from "../../services/api";
import ProductCard from "../../components/shared/ProductCard";

const CATEGORIES = ["All","Stage","Ceiling","Hall","Chair Cover","Table Cover","Pillar","Backdrop","Sash & Ribbon","Other"];

export default function Products() {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(searchParams.get("category") || "All");
  const [filters, setFilters] = useState({
    isPopular: searchParams.get("isPopular") === "true",
    isNew: searchParams.get("isNew") === "true",
  });

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = {};
      if (category !== "All") params.category = category;
      if (filters.isPopular) params.isPopular = true;
      if (filters.isNew) params.isNew = true;
      if (search) params.search = search;
      const { data } = await productAPI.getAll(params);
      setProducts(data.products);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetchProducts(); }, [category, filters]);

  const handleSearch = (e) => { e.preventDefault(); fetchProducts(); };
  const clearFilters = () => { setCategory("All"); setFilters({ isPopular: false, isNew: false }); setSearch(""); };
  const hasFilters = category !== "All" || filters.isPopular || filters.isNew || search;

  return (
    <div className="min-h-screen bg-[#FAF7F2] page-enter">
      {/* Header */}
      <div className="bg-[#1a1a2e] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-[#C9952A] text-xs tracking-[0.25em] uppercase font-semibold mb-2">Premium Collection</p>
          <h1 className="font-display text-4xl font-bold">Design Catalog</h1>
          <p className="text-white/50 mt-1 text-sm">Browse our premium event decoration fabrics</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search + Filters */}
        <div className="flex flex-col lg:flex-row gap-4 mb-6">
          <form onSubmit={handleSearch} className="flex-1 relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6B6B6B]" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search designs..." className="input-field pl-11" />
          </form>
          <div className="flex gap-2 flex-wrap">
            {["isPopular","isNew"].map(f => (
              <button key={f} onClick={() => setFilters(p => ({...p,[f]:!p[f]}))}
                className={`px-4 py-2.5 rounded-xl text-sm font-medium border-2 transition-all ${
                  filters[f] ? "bg-[#C9952A] border-[#C9952A] text-white" : "border-[#E0D5C5] text-[#6B6B6B] hover:border-[#C9952A] hover:text-[#C9952A] bg-white"
                }`}>
                {f === "isPopular" ? "⭐ Popular" : "✨ New"}
              </button>
            ))}
            {hasFilters && (
              <button onClick={clearFilters}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm text-red-500 border-2 border-red-200 hover:bg-red-50 transition-all bg-white">
                <X size={13} /> Clear
              </button>
            )}
          </div>
        </div>

        {/* Category pills */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-7">
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => setCategory(cat)}
              className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium border-2 transition-all ${
                category === cat
                  ? "bg-[#1a1a2e] border-[#1a1a2e] text-white shadow-md"
                  : "border-[#E0D5C5] text-[#6B6B6B] hover:border-[#C9952A] hover:text-[#C9952A] bg-white"
              }`}>{cat}</button>
          ))}
        </div>

        {!loading && (
          <p className="text-sm text-[#6B6B6B] mb-5">
            Showing <span className="font-semibold text-[#1a1a2e]">{products.length}</span> design{products.length !== 1 ? "s" : ""}
          </p>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_,i) => (
              <div key={i} className="rounded-2xl overflow-hidden">
                <div className="skeleton h-52 w-full" />
                <div className="p-4 space-y-2">
                  <div className="skeleton h-4 w-3/4 rounded" />
                  <div className="skeleton h-3 w-full rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🧵</div>
            <h3 className="font-display text-xl text-[#1a1a2e] mb-2">No designs found</h3>
            <p className="text-[#6B6B6B] text-sm">Try adjusting your filters.</p>
            <button onClick={clearFilters} className="btn-outline mt-4 text-sm">Clear Filters</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map(p => <div key={p._id} className="animate-fade-in"><ProductCard product={p} /></div>)}
          </div>
        )}
      </div>
    </div>
  );
}
