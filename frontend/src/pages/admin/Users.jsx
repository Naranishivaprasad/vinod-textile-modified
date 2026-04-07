import { useEffect, useState } from "react";
import { Trash2, User, Mail, Phone, Calendar, Search } from "lucide-react";
import { adminAPI } from "../../services/api";
import toast from "react-hot-toast";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await adminAPI.getUsers();
        setUsers(data.users);
        setFiltered(data.users);
      } catch {
        toast.error("Failed to load users.");
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  useEffect(() => {
    if (!search) {
      setFiltered(users);
    } else {
      const q = search.toLowerCase();
      setFiltered(
        users.filter(
          (u) =>
            u.name.toLowerCase().includes(q) ||
            u.email.toLowerCase().includes(q) ||
            (u.phone && u.phone.includes(q))
        )
      );
    }
  }, [search, users]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete user "${name}"? This cannot be undone.`)) return;
    try {
      await adminAPI.deleteUser(id);
      toast.success("User deleted.");
      setUsers((prev) => prev.filter((u) => u._id !== id));
    } catch {
      toast.error("Delete failed.");
    }
  };

  return (
    <div className="space-y-6 page-enter">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#1a1a2e]">User Management</h1>
          <p className="text-gray-500 mt-1">{filtered.length} customer{filtered.length !== 1 ? "s" : ""}</p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email…"
            className="input-field pl-10 text-sm"
          />
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <div key={i} className="skeleton h-20 rounded-2xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl p-16 text-center border border-[#E0D5C5]">
          <User size={48} className="mx-auto mb-3 text-purple-200" />
          <p className="text-gray-500">No users found.</p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block bg-white rounded-2xl shadow-sm border border-[#E0D5C5] overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="bg-[#FAF7F2] border-b border-[#E0D5C5]">
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">User</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Contact</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Joined</th>
                  <th className="text-right text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-50">
                {filtered.map((user) => (
                  <tr key={user._id} className="hover:bg-[#FAF7F2]/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#C9952A]/10 flex items-center justify-center font-bold text-[#C9952A] text-sm flex-shrink-0">
                          {user.name[0]?.toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-[#1a1a2e] text-sm">{user.name}</p>
                          <p className="text-xs text-gray-400 flex items-center gap-1">
                            <Mail size={10} /> {user.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-600 flex items-center gap-1.5">
                        <Phone size={12} className="text-[#C9952A]" />
                        {user.phone || <span className="text-gray-300 italic">—</span>}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-500 flex items-center gap-1.5">
                        <Calendar size={12} className="text-[#C9952A]" />
                        {new Date(user.createdAt).toLocaleDateString("en-IN", {
                          day: "2-digit", month: "short", year: "numeric",
                        })}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleDelete(user._id, user.name)}
                        className="inline-flex items-center gap-1.5 text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-2 rounded-xl text-sm font-medium transition-colors"
                      >
                        <Trash2 size={13} /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-3">
            {filtered.map((user) => (
              <div key={user._id} className="bg-white rounded-2xl p-4 border border-[#E0D5C5] shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[#C9952A]/10 flex items-center justify-center font-bold text-[#C9952A] text-sm flex-shrink-0">
                      {user.name[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-[#1a1a2e]">{user.name}</p>
                      <p className="text-xs text-gray-400">{user.email}</p>
                      {user.phone && <p className="text-xs text-gray-400 mt-0.5">{user.phone}</p>}
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(user._id, user.name)}
                    className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className="mt-3 pt-3 border-t border-[#F0EBE1] flex items-center gap-1.5 text-xs text-gray-400">
                  <Calendar size={11} />
                  Joined {new Date(user.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
