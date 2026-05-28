// import { useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import { motion } from "framer-motion";
// import toast from "react-hot-toast";
// import api from "../api/axios";
// import useStore from "../store/useStore";
// import { Brain, User, Mail, Lock } from "lucide-react";

// export default function Register() {
//   const [form, setForm] = useState({ name: "", email: "", password: "" });
//   const [loading, setLoading] = useState(false);
//   const { login } = useStore();
//   const navigate = useNavigate();

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     try {
//       const res = await api.post("/api/auth/register", form);
//       login(res.data.access_token, { name: res.data.name, email: form.email });
//       toast.success("Account created!");
//       navigate("/resume-upload");
//     } catch (err) {
//       toast.error(err.response?.data?.detail || "Registration failed");
//     }
//     setLoading(false);
//   };

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-[#0a0a1a] px-4">
//       <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass p-10 w-full max-w-md">
//         <div className="flex items-center gap-2 mb-8 justify-center">
//           <Brain className="text-red-500" size={32} />
//           <span className="text-2xl font-bold">InterviewAI</span>
//         </div>
//         <h2 className="text-3xl font-bold mb-2 text-center">Create Account</h2>
//         <p className="text-gray-400 text-center mb-8">Start your AI interview journey</p>
//         <form onSubmit={handleSubmit} className="space-y-5">
//           {[
//             { key: "name", icon: <User size={18} />, type: "text", placeholder: "Full Name" },
//             { key: "email", icon: <Mail size={18} />, type: "email", placeholder: "Email" },
//             { key: "password", icon: <Lock size={18} />, type: "password", placeholder: "Password" },
//           ].map(({ key, icon, type, placeholder }) => (
//             <div key={key} className="relative">
//               <span className="absolute left-3 top-3.5 text-gray-400">{icon}</span>
//               <input type={type} placeholder={placeholder} value={form[key]}
//                 onChange={(e) => setForm({ ...form, [key]: e.target.value })}
//                 className="w-full pl-10 pr-4 py-3 bg-white/5 border border-gray-700 rounded-xl focus:border-red-500 outline-none transition" required />
//             </div>
//           ))}
//           <button type="submit" disabled={loading}
//             className="w-full py-3 bg-red-500 hover:bg-red-600 rounded-xl font-bold text-lg transition-all disabled:opacity-50">
//             {loading ? "Creating..." : "Create Account"}
//           </button>
//         </form>
//         <p className="text-center text-gray-400 mt-6">
//           Have account? <Link to="/login" className="text-red-400 hover:underline">Sign In</Link>
//         </p>
//       </motion.div>
//     </div>
//   );
// }



import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import api from "../api/axios";
import useStore from "../store/useStore";
import { Brain, User, Mail, Lock } from "lucide-react";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const { login } = useStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/api/auth/register", form);

      console.log("REGISTER RESPONSE:", res.data);

      // FIX: backend "token" return karta hai, "access_token" nahi
      login(res.data.token, res.data.user);

      toast.success("Account created!");
      navigate("/resume-upload");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Registration failed");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a1a] px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass p-10 w-full max-w-md"
      >
        <div className="flex items-center gap-2 mb-8 justify-center">
          <Brain className="text-red-500" size={32} />
          <span className="text-2xl font-bold">InterviewAI</span>
        </div>

        <h2 className="text-3xl font-bold mb-2 text-center">Create Account</h2>
        <p className="text-gray-400 text-center mb-8">
          Start your AI interview journey
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          {[
            { key: "name", icon: <User size={18} />, type: "text", placeholder: "Full Name" },
            { key: "email", icon: <Mail size={18} />, type: "email", placeholder: "Email" },
            { key: "password", icon: <Lock size={18} />, type: "password", placeholder: "Password" },
          ].map(({ key, icon, type, placeholder }) => (
            <div key={key} className="relative">
              <span className="absolute left-3 top-3.5 text-gray-400">{icon}</span>
              <input
                type={type}
                placeholder={placeholder}
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                className="w-full pl-10 pr-4 py-3 bg-white/5 border border-gray-700 rounded-xl focus:border-red-500 outline-none transition"
                required
              />
            </div>
          ))}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-red-500 hover:bg-red-600 rounded-xl font-bold text-lg transition-all disabled:opacity-50"
          >
            {loading ? "Creating..." : "Create Account"}
          </button>
        </form>

        <p className="text-center text-gray-400 mt-6">
          Have account?{" "}
          <Link to="/login" className="text-red-400 hover:underline">
            Sign In
          </Link>
        </p>
      </motion.div>
    </div>
  );
}