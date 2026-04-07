import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles, Star, Shield, Truck, Package, Scissors, Clock, Phone, Mail, MapPin, Instagram, Facebook, Twitter, Palette } from "lucide-react";
import { productAPI } from "../../services/api";
import ProductCard from "../../components/shared/ProductCard";

const SLIDES = [
  {
    img: "https://wallpaperaccess.com/full/3732128.jpg",
    tag: "Grand Stage Setups",
    title: "Fabric That Makes Events Unforgettable",
    sub: "Premium bulk event decoration fabrics — stage, ceiling, chairs & more.",
  },
  {
    img: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1600&q=80",
    tag: "Wedding Mandap Draping",
    title: "Royal Drapes for Every Celebration",
    sub: "Custom designs, bulk pricing & fast turnaround for decorators across Hyderabad.",
  },
  {
    img: "https://i.pinimg.com/originals/30/23/f5/3023f5827539109d9e15673cf2734876.jpg",
    tag: "Ceiling & Hall Decor",
    title: "Transform Any Venue Into a Dream",
    sub: "From intimate gatherings to grand receptions — we supply it all.",
  },
];

const CATEGORIES = [
  { label: "Stage",        emoji: "🎭", img: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=400&q=70" },
  { label: "Ceiling",      emoji: "✨", img: "https://images.unsplash.com/photo-1478146896981-b80fe463b330?w=400&q=70" },
  { label: "Chair Cover",  emoji: "🪑", img: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&q=70" },
  { label: "Hall",         emoji: "🏢", img: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=400&q=70" },
  { label: "Backdrop",     emoji: "🖼️", img: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=400&q=70" },
  { label: "Table Cover",  emoji: "🍽️", img: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400&q=70" },
];

const FEATURES = [
  { icon: Package,  title: "Bulk Pricing",     desc: "10% off on 500+ unit orders", color: "from-amber-400 to-orange-400" },
  { icon: Scissors, title: "Custom Designs",   desc: "Upload image, audio & brief", color: "from-purple-400 to-indigo-400" },
  { icon: Clock,    title: "Fast Delivery",    desc: "Quick turnaround guaranteed", color: "from-teal-400 to-cyan-400" },
  { icon: Shield,   title: "Quality Assured",  desc: "Premium durable fabric", color: "from-rose-400 to-pink-400" },
];

export default function Home() {
  const [slide, setSlide] = useState(0);
  const [popular, setPopular] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loadingPop, setLoadingPop] = useState(true);
  const timerRef = useRef(null);

  const startTimer = () => {
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => setSlide(s => (s + 1) % SLIDES.length), 5000);
  };

  useEffect(() => {
    startTimer();
    return () => clearInterval(timerRef.current);
  }, []);

  const goTo = (i) => { setSlide(i); startTimer(); };
  const prev = () => goTo((slide - 1 + SLIDES.length) % SLIDES.length);
  const next = () => goTo((slide + 1) % SLIDES.length);

  useEffect(() => {
    const load = async () => {
      try {
        const [p, n] = await Promise.all([
          productAPI.getAll({ isPopular: true }),
          productAPI.getAll({ isNew: true }),
        ]);
        setPopular(p.data.products.slice(0, 4));
        setNewArrivals(n.data.products.slice(0, 4));
      } catch {}
      finally { setLoadingPop(false); }
    };
    load();
  }, []);

  return (
    <div className="min-h-screen bg-[#FAF7F2]">

      {/* ── Hero Carousel ─────────────────────────────────────────── */}
      <section className="relative h-[85vh] min-h-[520px] overflow-hidden">
        {SLIDES.map((s, i) => (
          <div key={i}
            className="absolute inset-0 transition-opacity duration-700"
            style={{ opacity: i === slide ? 1 : 0, zIndex: i === slide ? 1 : 0 }}>
            <img src={s.img} alt={s.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
          </div>
        ))}

        {/* Content */}
        <div className="relative z-10 h-full flex items-center">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 w-full">
            <div className="max-w-2xl" key={slide}>
              <div className="inline-flex items-center gap-2 bg-[#C9952A]/20 border border-[#C9952A]/40 rounded-full px-4 py-1.5 text-sm text-[#E8B84B] mb-5 animate-fade-in backdrop-blur-sm">
                <Sparkles size={13} /> {SLIDES[slide].tag}
              </div>
              <h1 className="font-display text-5xl lg:text-6xl xl:text-7xl font-bold text-white leading-[1.05] mb-5 animate-slide-up">
                {SLIDES[slide].title}
              </h1>
              <p className="text-white/70 text-lg mb-8 animate-slide-up" style={{ animationDelay: "0.1s" }}>
                {SLIDES[slide].sub}
              </p>
              <div className="flex gap-4 animate-slide-up" style={{ animationDelay: "0.2s" }}>
                <Link to="/products" className="btn-primary flex items-center gap-2">
                  Browse Designs <ArrowRight size={16} />
                </Link>
                <Link to="/register"
                  className="flex items-center gap-2 border border-white/30 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-white/10 transition-all backdrop-blur-sm">
                  Get Started Free
                </Link>
                <Link to="/custom-order"
                  className="flex items-center gap-2 border border-[#C9952A]/60 bg-[#C9952A]/15 text-[#E8B84B] px-6 py-3 rounded-xl text-sm font-semibold hover:bg-[#C9952A]/25 transition-all backdrop-blur-sm">
                  <Palette size={15} /> Send Your Design
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Arrows */}
        <button onClick={prev}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-11 h-11 bg-black/30 hover:bg-black/50 border border-white/20 rounded-full flex items-center justify-center text-white transition-all backdrop-blur-sm">
          <ChevronLeft size={20} />
        </button>
        <button onClick={next}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-11 h-11 bg-black/30 hover:bg-black/50 border border-white/20 rounded-full flex items-center justify-center text-white transition-all backdrop-blur-sm">
          <ChevronRight size={20} />
        </button>

        {/* Dots */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex gap-2">
          {SLIDES.map((_, i) => (
            <button key={i} onClick={() => goTo(i)}
              className={`rounded-full transition-all duration-300 ${i === slide ? "w-7 h-2 bg-[#C9952A]" : "w-2 h-2 bg-white/40 hover:bg-white/70"}`} />
          ))}
        </div>

        {/* Stats strip */}
        <div className="absolute bottom-0 left-0 right-0 z-10 bg-black/30 backdrop-blur-md border-t border-white/10">
          <div className="max-w-7xl mx-auto px-6 py-3 flex gap-8 justify-center sm:justify-start">
            {[["500+","Designs"],["10K+","Orders Delivered"],["50+","Event Types"],["15+","Years Experience"]].map(([val,label])=>(
              <div key={label} className="text-center sm:text-left">
                <p className="font-display text-xl font-bold text-[#C9952A]">{val}</p>
                <p className="text-white/50 text-xs">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Categories ────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="mb-10">
          <p className="section-label mb-2">Browse by type</p>
          <h2 className="font-display text-4xl font-bold text-[#1a1a2e]">Shop by Category</h2>
          <div className="gold-line mt-3" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {CATEGORIES.map(({ label, img }) => (
            <Link key={label} to={`/products?category=${label}`}
              className="group relative rounded-2xl overflow-hidden h-36 cursor-pointer shadow-md hover:shadow-xl transition-all duration-300">
              <img src={img} alt={label} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3">
                <p className="font-display font-semibold text-white text-sm leading-tight">{label}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Popular Products ──────────────────────────────────────── */}
      {(popular.length > 0 || loadingPop) && (
        <section className="bg-[#F0EBE1] py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="section-label mb-2 flex items-center gap-1.5"><Star size={12} /> Best Sellers</p>
                <h2 className="font-display text-4xl font-bold text-[#1a1a2e]">Popular Designs</h2>
                <div className="gold-line mt-3" />
              </div>
              <Link to="/products?isPopular=true" className="flex items-center gap-1 text-sm text-[#C9952A] font-semibold hover:underline">
                View all <ChevronRight size={14} />
              </Link>
            </div>

            {loadingPop ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[...Array(4)].map((_, i) => <div key={i} className="rounded-2xl overflow-hidden"><div className="skeleton h-52 w-full" /><div className="p-4 space-y-2"><div className="skeleton h-4 w-3/4 rounded" /><div className="skeleton h-3 w-full rounded" /></div></div>)}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {popular.map(p => <ProductCard key={p._id} product={p} />)}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── New Arrivals ──────────────────────────────────────────── */}
      {newArrivals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="section-label mb-2 flex items-center gap-1.5"><Sparkles size={12} /> Fresh Drops</p>
              <h2 className="font-display text-4xl font-bold text-[#1a1a2e]">New Arrivals</h2>
              <div className="gold-line mt-3" />
            </div>
            <Link to="/products?isNew=true" className="flex items-center gap-1 text-sm text-[#C9952A] font-semibold hover:underline">
              View all <ChevronRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newArrivals.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>
      )}

      {/* ── Why Us ─ Navy/Indigo gradient replacing black ──────── */}
      <section className="py-16 relative overflow-hidden" style={{ background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 40%, #0f3460 100%)" }}>
        {/* Decorative orbs */}
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-10" style={{ background: "radial-gradient(circle, #C9952A, transparent)", transform: "translate(30%, -30%)" }} />
        <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full opacity-10" style={{ background: "radial-gradient(circle, #E8B84B, transparent)", transform: "translate(-30%, 30%)" }} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center mb-12">
            <p className="section-label mb-2 text-[#E8B84B]">Our Promise</p>
            <h2 className="font-display text-4xl font-bold text-white">Why Vinod Textile?</h2>
            <div className="gold-line mx-auto mt-3" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="bg-white/6 border border-white/10 rounded-2xl p-6 hover:bg-white/10 hover:border-[#C9952A]/40 transition-all group">
                <div className={`w-12 h-12 bg-gradient-to-br ${color} rounded-xl flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
                  <Icon size={22} className="text-white" />
                </div>
                <h3 className="font-display font-semibold text-white text-lg mb-1">{title}</h3>
                <p className="text-white/50 text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="relative rounded-3xl overflow-hidden">
          <img src="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1400&q=80"
            alt="Event" className="w-full h-72 object-cover" />
          <div className="absolute inset-0" style={{ background: "linear-gradient(90deg, rgba(26,26,46,0.92) 0%, rgba(15,52,96,0.7) 100%)" }} />
          <div className="absolute inset-0 flex items-center px-8 lg:px-14">
            <div>
              <h2 className="font-display text-4xl lg:text-5xl font-bold text-white mb-3">
                Ready to Place a Bulk Order?
              </h2>
              <p className="text-white/60 max-w-lg mb-7">
                Register now for full catalog access, custom orders & exclusive bulk discounts.
              </p>
              <Link to="/register" className="btn-primary inline-flex items-center gap-2">
                Create Free Account <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>


      {/* ── Custom Design CTA ─────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="rounded-3xl p-8 flex flex-col sm:flex-row items-center justify-between gap-6"
          style={{ background: "linear-gradient(135deg, #1a1a2e 0%, #0f3460 100%)" }}>
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 bg-[#C9952A] rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-[#C9952A]/30">
              <Palette size={26} className="text-white" />
            </div>
            <div>
              <h3 className="font-display text-2xl font-bold text-white">Have Your Own Design?</h3>
              <p className="text-white/55 text-sm mt-0.5">Upload your design image and we'll make it for you — custom fabric, custom size, custom everything.</p>
            </div>
          </div>
          <Link to="/custom-order"
            className="flex-shrink-0 flex items-center gap-2 bg-[#C9952A] hover:bg-[#A67C1E] text-white font-semibold px-7 py-3.5 rounded-xl transition-all shadow-lg shadow-[#C9952A]/30 whitespace-nowrap">
            <Palette size={16} /> Send My Design <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      {/* ── Footer ── Beautiful rich footer ───────────────────────── */}
      <footer style={{ background: "linear-gradient(160deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)" }}>
        {/* Top section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">

            {/* Brand */}
            <div className="lg:col-span-1">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-[#C9952A] rounded-xl flex items-center justify-center shadow-lg shadow-[#C9952A]/30">
                  <Scissors size={18} className="text-white" />
                </div>
                <div>
                  <p className="font-display font-bold text-xl text-white leading-none">Vinod Textile</p>
                  <p className="text-[9px] tracking-[0.3em] text-[#E8B84B] uppercase mt-0.5">Est. 2009</p>
                </div>
              </div>
              <p className="text-white/50 text-sm leading-relaxed mb-5">
                Hyderabad's premier supplier of premium event decoration fabrics. Serving decorators, event planners & wedding vendors across Telangana.
              </p>
              {/* Social */}
              <div className="flex gap-3">
                {[Instagram, Facebook, Twitter].map((Icon, i) => (
                  <a key={i} href="#"
                    className="w-9 h-9 bg-white/8 hover:bg-[#C9952A] border border-white/10 hover:border-[#C9952A] rounded-xl flex items-center justify-center text-white/50 hover:text-white transition-all">
                    <Icon size={15} />
                  </a>
                ))}
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#E8B84B] mb-4">Quick Links</p>
              <ul className="space-y-2.5">
                {[
                  { label: "Home", to: "/" },
                  { label: "Products", to: "/products" },
                  { label: "Register", to: "/register" },
                  { label: "Login", to: "/login" },
                ].map(({ label, to }) => (
                  <li key={label}>
                    <Link to={to} className="text-white/50 hover:text-[#E8B84B] text-sm transition-colors flex items-center gap-2 group">
                      <span className="w-1 h-1 rounded-full bg-[#C9952A] group-hover:w-2 transition-all" />
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Categories */}
            <div>
              <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#E8B84B] mb-4">Categories</p>
              <ul className="space-y-2.5">
                {["Stage", "Ceiling", "Hall", "Chair Cover", "Backdrop", "Table Cover"].map((c) => (
                  <li key={c}>
                    <Link to={`/products?category=${c}`} className="text-white/50 hover:text-[#E8B84B] text-sm transition-colors flex items-center gap-2 group">
                      <span className="w-1 h-1 rounded-full bg-[#C9952A] group-hover:w-2 transition-all" />
                      {c}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div>
              <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#E8B84B] mb-4">Contact Us</p>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-[#C9952A]/15 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                    <MapPin size={14} className="text-[#C9952A]" />
                  </div>
                  <p className="text-white/50 text-sm leading-relaxed">Laad Bazaar, Hyderabad,<br />Telangana 500002</p>
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-[#C9952A]/15 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Phone size={14} className="text-[#C9952A]" />
                  </div>
                  <a href="tel:+919876543210" className="text-white/50 hover:text-[#E8B84B] text-sm transition-colors">+91 98765 43210</a>
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-[#C9952A]/15 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Mail size={14} className="text-[#C9952A]" />
                  </div>
                  <a href="mailto:info@vinodtextile.in" className="text-white/50 hover:text-[#E8B84B] text-sm transition-colors">info@vinodtextile.in</a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Gold divider */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-px" style={{ background: "linear-gradient(90deg, transparent, #C9952A, transparent)" }} />
        </div>

        {/* Bottom bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
            <p className="text-white/25 text-xs">© {new Date().getFullYear()} Vinod Textile. All rights reserved.</p>
            <p className="text-white/25 text-xs">Premium Event Decoration Fabric · Hyderabad, Telangana</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
