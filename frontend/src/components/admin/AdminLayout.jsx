import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { LayoutDashboard, ShoppingBag, Palette, Users, LogOut, Menu, X, Scissors, ChevronRight } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const navItems = [
  { to: "/admin",          label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/orders",   label: "Orders",    icon: ShoppingBag },
  { to: "/admin/products", label: "Designs",   icon: Palette },
  { to: "/admin/users",    label: "Users",     icon: Users },
];

function Sidebar({ onClose }) {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate("/"); };

  return (
    <aside className="flex flex-col h-full w-64 text-white" style={{ background: "linear-gradient(160deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)" }}>
      {/* Brand */}
      <div className="px-5 py-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#C9952A] rounded-xl flex items-center justify-center shadow-lg shadow-[#C9952A]/30">
            <Scissors size={19} className="text-white" />
          </div>
          <div>
            <p className="font-display font-bold text-xl leading-none tracking-wide">Vinod Textile</p>
            <p className="text-[9px] tracking-[0.3em] text-[#E8B84B] uppercase mt-0.5">Admin Panel</p>
          </div>
        </div>
      </div>

      {/* User */}
      <div className="px-5 py-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-[#C9952A]/20 border border-[#C9952A]/50 rounded-full flex items-center justify-center font-bold text-[#E8B84B] text-sm shadow-inner">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-semibold">{user?.name}</p>
            <p className="text-xs text-white/40">Administrator</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} onClick={onClose}
            className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>
            {({ isActive }) => (
              <>
                <Icon size={17} />
                <span className="flex-1">{label}</span>
                {isActive && <ChevronRight size={13} className="opacity-60" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="px-3 py-4 border-t border-white/10">
        <button onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-white/50 hover:text-red-400 hover:bg-red-500/10 w-full transition-all">
          <LogOut size={16} /> Logout
        </button>
      </div>
    </aside>
  );
}

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-[#FAF7F2] overflow-hidden">
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex">
        <Sidebar />
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10">
            <Sidebar onClose={() => setSidebarOpen(false)} />
          </div>
          <button className="absolute top-4 right-4 z-20 p-2 bg-white/10 rounded-full text-white" onClick={() => setSidebarOpen(false)}>
            <X size={18} />
          </button>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile topbar */}
        <header className="lg:hidden px-4 py-3 flex items-center justify-between border-b border-[#E0D5C5]" style={{ background: "linear-gradient(90deg, #1a1a2e, #0f3460)" }}>
          <button onClick={() => setSidebarOpen(true)} className="p-2 text-white/70 hover:text-white">
            <Menu size={22} />
          </button>
          <div className="flex items-center gap-2">
            <Scissors size={16} className="text-[#C9952A]" />
            <span className="font-display font-bold text-white">Vinod Textile</span>
          </div>
          <div className="w-9" />
        </header>

        <main className="flex-1 overflow-y-auto p-5 lg:p-8">
          <div className="page-enter">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
