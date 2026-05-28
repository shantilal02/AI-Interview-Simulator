import { Link, useNavigate } from "react-router-dom";
import useStore from "../store/useStore";
import { LogOut, Brain } from "lucide-react";

export default function Navbar() {
  const { user, logout } = useStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-4 glass border-b border-red-500/10">
      <Link to="/dashboard" className="flex items-center gap-2 text-xl font-bold text-white">
        <Brain className="text-red-500" size={28} />
        <span>InterviewAI</span>
      </Link>
      {user && (
        <div className="flex items-center gap-4">
          <span className="text-gray-400 text-sm">Hello, <span className="text-white font-semibold">{user.name}</span></span>
          <button onClick={handleLogout} className="flex items-center gap-1 text-sm text-red-400 hover:text-red-300 transition-colors">
            <LogOut size={16} /> Logout
          </button>
        </div>
      )}
    </nav>
  );
}