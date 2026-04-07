import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Scissors, Mail, Lock, User, Phone } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function Register() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "" });
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await register(form);
    if (result.success) navigate("/");
  };

  const fields = [
    { name:"name",     label:"Full Name",     type:"text",     placeholder:"Shiva Prasad",       icon:User },
    { name:"email",    label:"Email",         type:"email",    placeholder:"you@example.com",    icon:Mail },
    { name:"phone",    label:"Phone Number",  type:"tel",      placeholder:"+91 9876543210",     icon:Phone },
    { name:"password", label:"Password",      type:showPass?"text":"password", placeholder:"••••••••", icon:Lock, toggle:true },
  ];

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex flex-1 relative">
        <img src="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1200&q=80"
          alt="Event" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1a1a2e]/80 to-transparent flex items-center px-12">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-[#C9952A] rounded-xl flex items-center justify-center">
                <Scissors size={18} className="text-white" />
              </div>
              <span className="font-display font-bold text-2xl text-white">Vinod Textile</span>
            </div>
            <h2 className="font-display text-4xl font-bold text-white leading-tight mb-3">
              Join Thousands of<br />Event Decorators
            </h2>
            <p className="text-white/60 text-sm max-w-xs">Get access to 500+ designs, bulk pricing & custom orders.</p>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8 bg-[#FAF7F2]">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-9 h-9 bg-[#C9952A] rounded-xl flex items-center justify-center">
              <Scissors size={16} className="text-white" />
            </div>
            <span className="font-display font-bold text-xl text-[#1a1a2e]">Vinod Textile</span>
          </div>

          <h1 className="font-display text-3xl font-bold text-[#1a1a2e] mb-1">Create account</h1>
          <p className="text-[#6B6B6B] text-sm mb-8">Start ordering premium event fabrics</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {fields.map(({ name, label, type, placeholder, icon: Icon, toggle }) => (
              <div key={name}>
                <label className="block text-xs font-semibold text-[#6B6B6B] uppercase tracking-wider mb-1.5">{label}</label>
                <div className="relative">
                  <Icon size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6B6B6B]" />
                  <input type={type} name={name} value={form[name]}
                    onChange={e => setForm({...form,[name]:e.target.value})}
                    placeholder={placeholder} required={name !== "phone"}
                    className={`input-field pl-11 ${toggle ? "pr-11" : ""}`} />
                  {toggle && (
                    <button type="button" onClick={() => setShowPass(!showPass)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6B6B6B] hover:text-[#1a1a2e]">
                      {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  )}
                </div>
              </div>
            ))}
            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 mt-2">
              {loading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : "Create Account"}
            </button>
          </form>

          <p className="text-center text-sm text-[#6B6B6B] mt-6">
            Already have an account?{" "}
            <Link to="/login" className="text-[#C9952A] font-semibold hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
