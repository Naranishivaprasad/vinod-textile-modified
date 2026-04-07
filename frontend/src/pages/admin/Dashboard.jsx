import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag, Clock, CheckCircle, XCircle, Users, Palette, ArrowRight, CheckCheck, TrendingUp } from "lucide-react";
import { adminAPI } from "../../services/api";
import StatusBadge from "../../components/shared/StatusBadge";

const fmt = (n) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

const StatCard = ({ icon: Icon, label, value, accent }) => (
  <div className="bg-white rounded-2xl p-5 border border-[#E0D5C5] flex items-center gap-4 hover:shadow-md transition-all">
    <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: accent + "18" }}>
      <Icon size={22} style={{ color: accent }} />
    </div>
    <div>
      <p className="text-2xl font-bold text-[#1a1a2e] font-display">{value}</p>
      <p className="text-sm text-[#6B6B6B]">{label}</p>
    </div>
  </div>
);

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getDashboard().then(r => setData(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">{[...Array(5)].map((_,i)=><div key={i} className="skeleton h-24 rounded-2xl"/>)}</div>
      <div className="skeleton h-72 rounded-2xl"/>
    </div>
  );

  const { stats, recentOrders } = data || {};
  const cards = [
    { icon: ShoppingBag, label: "Total Orders",   value: stats?.total    || 0, accent: "#C9952A" },
    { icon: Clock,       label: "Pending",         value: stats?.pending  || 0, accent: "#F59E0B" },
    { icon: CheckCircle, label: "Accepted",         value: stats?.accepted || 0, accent: "#10B981" },
    { icon: XCircle,     label: "Rejected",         value: stats?.rejected || 0, accent: "#EF4444" },
    { icon: CheckCheck,  label: "Completed",        value: stats?.completed|| 0, accent: "#3B82F6" },
  ];

  return (
    <div className="space-y-7 page-enter">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#1a1a2e]">Dashboard</h1>
        <p className="text-[#6B6B6B] mt-1 text-sm">Overview of Vinod Textile operations</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {cards.map(c => <StatCard key={c.label} {...c} />)}
      </div>

      {/* Status bar */}
      {stats?.total > 0 && (
        <div className="bg-white rounded-2xl p-6 border border-[#E0D5C5]">
          <h3 className="font-display font-semibold text-[#1a1a2e] mb-4">Order Distribution</h3>
          <div className="flex rounded-xl overflow-hidden h-3 gap-0.5">
            {[
              { key:"pending",   color:"#F59E0B", count:stats.pending },
              { key:"accepted",  color:"#10B981", count:stats.accepted },
              { key:"completed", color:"#3B82F6", count:stats.completed },
              { key:"rejected",  color:"#EF4444", count:stats.rejected },
            ].filter(x=>x.count>0).map(({key,color,count})=>(
              <div key={key} style={{ width:`${(count/stats.total)*100}%`, background: color }} className="rounded-sm transition-all" />
            ))}
          </div>
          <div className="flex gap-5 mt-3 flex-wrap">
            {[
              { label:"Pending",   color:"#F59E0B", count:stats.pending },
              { label:"Accepted",  color:"#10B981", count:stats.accepted },
              { label:"Completed", color:"#3B82F6", count:stats.completed },
              { label:"Rejected",  color:"#EF4444", count:stats.rejected },
            ].map(({label,color,count})=>(
              <div key={label} className="flex items-center gap-1.5 text-xs text-[#6B6B6B]">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
                {label}: <strong className="text-[#1a1a2e]">{count}</strong>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Orders */}
      <div className="bg-white rounded-2xl border border-[#E0D5C5] overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#F0EBE1]">
          <h3 className="font-display font-semibold text-[#1a1a2e]">Recent Orders</h3>
          <Link to="/admin/orders" className="flex items-center gap-1 text-xs text-[#C9952A] font-semibold hover:underline">
            View all <ArrowRight size={13} />
          </Link>
        </div>
        {!recentOrders?.length ? (
          <div className="text-center py-12 text-[#6B6B6B]">
            <ShoppingBag size={36} className="mx-auto mb-2 opacity-20" />
            <p className="text-sm">No orders yet</p>
          </div>
        ) : (
          <div className="divide-y divide-[#F0EBE1]">
            {recentOrders.map(order => (
              <div key={order._id} className="px-6 py-4 flex items-center gap-4 hover:bg-[#FAF7F2] transition-colors">
                <div className="w-10 h-10 bg-[#C9952A]/10 rounded-xl flex items-center justify-center flex-shrink-0">
                  <ShoppingBag size={15} className="text-[#C9952A]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-[#1a1a2e] text-sm">{order.userId?.name || "User"}</p>
                  <p className="text-xs text-[#6B6B6B] truncate">{order.productId?.title} · {order.productId?.category}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <StatusBadge status={order.status} />
                  <p className="text-xs text-[#6B6B6B] mt-1">{new Date(order.createdAt).toLocaleDateString("en-IN")}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { to:"/admin/orders",   icon:ShoppingBag, label:"Manage Orders",  desc:"Accept, reject, update status" },
          { to:"/admin/products", icon:Palette,     label:"Manage Designs", desc:"Add, edit, delete products" },
          { to:"/admin/users",    icon:Users,       label:"Manage Users",   desc:"View and manage customers" },
        ].map(({ to, icon: Icon, label, desc }) => (
          <Link key={to} to={to}
            className="bg-white rounded-2xl p-5 border border-[#E0D5C5] hover:border-[#C9952A] hover:shadow-md transition-all group">
            <div className="w-10 h-10 bg-[#C9952A]/10 rounded-xl flex items-center justify-center mb-3 group-hover:bg-[#C9952A]/20 transition-colors">
              <Icon size={18} className="text-[#C9952A]" />
            </div>
            <p className="font-semibold text-[#1a1a2e] text-sm">{label}</p>
            <p className="text-xs text-[#6B6B6B] mt-0.5">{desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
