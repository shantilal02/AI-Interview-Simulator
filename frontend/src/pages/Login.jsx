import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import api from "../api/axios";
import useStore from "../store/useStore";
import { Brain, Mail, Lock } from "lucide-react";

export default function Login() {
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const login = useStore((state) => state.login);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      const res = await api.post("/api/auth/login", form);

      console.log("FULL RESPONSE:", res);
      console.log("RESPONSE DATA:", res.data);

      const token =
        res.data.access_token ||
        res.data.token ||
        res.data.accessToken;

      console.log("TOKEN FOUND:", token);

      if (!token) {
        toast.error("Token not received from backend");
        setLoading(false);
        return;
      }

      login(token, {
        name: res.data.user?.name || res.data.name || "User",
        email: res.data.user?.email || form.email,
      });

      console.log("TOKEN SAVED:", localStorage.getItem("token"));

      toast.success("Welcome back!");

      navigate("/dashboard");

    } catch (error) {
      console.error("LOGIN ERROR:", error);

      if (error.response) {
        console.log("ERROR RESPONSE:", error.response.data);
      }

      toast.error("Invalid credentials");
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
          <span className="text-2xl font-bold">
            InterviewAI
          </span>
        </div>

        <h2 className="text-3xl font-bold mb-2 text-center">
          Sign In
        </h2>

        <p className="text-gray-400 text-center mb-8">
          Continue your interview prep
        </p>

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          <div className="relative">
            <Mail
              className="absolute left-3 top-3.5 text-gray-400"
              size={18}
            />

            <input
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={(e) =>
                setForm({
                  ...form,
                  email: e.target.value,
                })
              }
              className="w-full pl-10 pr-4 py-3 bg-white/5 border border-gray-700 rounded-xl focus:border-red-500 outline-none transition"
              required
            />
          </div>

          <div className="relative">
            <Lock
              className="absolute left-3 top-3.5 text-gray-400"
              size={18}
            />

            <input
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={(e) =>
                setForm({
                  ...form,
                  password: e.target.value,
                })
              }
              className="w-full pl-10 pr-4 py-3 bg-white/5 border border-gray-700 rounded-xl focus:border-red-500 outline-none transition"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-red-500 hover:bg-red-600 rounded-xl font-bold text-lg transition-all disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="text-center text-gray-400 mt-6">
          No account?{" "}
          <Link
            to="/register"
            className="text-red-400 hover:underline"
          >
            Register
          </Link>
        </p>
      </motion.div>
    </div>
  );
}