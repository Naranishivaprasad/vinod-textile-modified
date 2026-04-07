import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { ShoppingBag, User, Heart, LogOut, Menu, X, LayoutDashboard, Scissors, ChevronDown, Palette } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = () => { logout(); navigate("/"); setDropdownOpen(false); };
  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 border-b border-white/5" style={{ background: 'linear-gradient(90deg, #1a1a2e, #0f3460)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 bg-[#C9952A] rounded-lg flex items-center justify-center">
              <Scissors size={17} className="text-white" />
            </div>
            <div>
              <span className="font-display font-bold text-xl text-white tracking-wide leading-none">Vinod</span>
              <span className="block text-[9px] tracking-[0.3em] text-[#C9952A] uppercase font-body">Textile</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {[{ to: "/", label: "Home" }, { to: "/products", label: "Designs" }, { to: "/custom-order", label: "Custom Design" }].map(({ to, label }) => (
              <Link key={to} to={to}
                className={`text-sm font-medium transition-colors relative pb-0.5 ${isActive(to) ? "text-[#C9952A]" : "text-white/70 hover:text-white"}`}>
                {label}
                {isActive(to) && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-[#C9952A] rounded-full" />}
              </Link>
            ))}

            {user ? (
              <div className="flex items-center gap-3">
                {isAdmin && (
                  <Link to="/admin" className="flex items-center gap-1.5 bg-[#C9952A] text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-[#A67C1E] transition-colors">
                    <LayoutDashboard size={13} /> Admin
                  </Link>
                )}
                <div className="relative">
                  <button onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="flex items-center gap-2 text-white/80 hover:text-white px-3 py-2 rounded-xl hover:bg-white/5 transition-all">
                    <div className="w-7 h-7 bg-[#C9952A]/20 border border-[#C9952A]/40 rounded-full flex items-center justify-center text-[#C9952A] font-bold text-xs">
                      {user.name[0].toUpperCase()}
                    </div>
                    <span className="text-sm">{user.name.split(" ")[0]}</span>
                    <ChevronDown size={13} className={`transition-transform ${dropdownOpen ? "rotate-180" : ""}`} />
                  </button>
                  {dropdownOpen && (
                    <div className="absolute right-0 mt-2 w-52 bg-[#16213e] border border-white/10 rounded-2xl shadow-2xl py-2 animate-fade-in">
                      {[
                        { to: "/profile", icon: User, label: "My Profile" },
                        { to: "/profile?tab=favorites", icon: Heart, label: "Favorites" },
                        { to: "/profile?tab=orders", icon: ShoppingBag, label: "My Orders" },
                      ].map(({ to, icon: Icon, label }) => (
                        <Link key={label} to={to} onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors">
                          <Icon size={14} className="text-[#C9952A]" /> {label}
                        </Link>
                      ))}
                      <hr className="my-1.5 border-white/10" />
                      <button onClick={handleLogout}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors w-full text-left">
                        <LogOut size={14} /> Logout
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="text-sm text-white/70 hover:text-white font-medium transition-colors">Login</Link>
                <Link to="/register" className="btn-primary !py-2 !px-5 text-sm">Register</Link>
              </div>
            )}
          </div>

          {/* Mobile */}
          <button className="md:hidden p-2 text-white/70 hover:text-white" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-[#16213e] border-t border-white/5 px-4 py-4 space-y-1 animate-slide-up">
          {[{ to: "/", label: "Home" }, { to: "/products", label: "Designs" }, { to: "/custom-order", label: "Custom Design" }].map(({ to, label }) => (
            <Link key={to} to={to} onClick={() => setMobileOpen(false)}
              className="block py-2.5 px-3 rounded-xl text-sm text-white/70 hover:text-white hover:bg-white/5">
              {label}
            </Link>
          ))}
          {user ? (
            <>
              {isAdmin && <Link to="/admin" onClick={() => setMobileOpen(false)} className="block py-2.5 px-3 text-sm text-[#C9952A] font-semibold">Admin Dashboard</Link>}
              <Link to="/profile" onClick={() => setMobileOpen(false)} className="block py-2.5 px-3 text-sm text-white/70">My Profile</Link>
              <button onClick={handleLogout} className="block w-full text-left py-2.5 px-3 text-sm text-red-400">Logout</button>
            </>
          ) : (
            <div className="flex gap-3 pt-2">
              <Link to="/login" onClick={() => setMobileOpen(false)} className="flex-1 text-center py-2.5 text-sm text-white/70 border border-white/10 rounded-xl">Login</Link>
              <Link to="/register" onClick={() => setMobileOpen(false)} className="flex-1 text-center py-2.5 text-sm btn-primary">Register</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
