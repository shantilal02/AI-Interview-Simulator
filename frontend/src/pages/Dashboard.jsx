import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../api/axios";
import useStore from "../store/useStore";
import Navbar from "../components/Navbar";
import { Play, FileText, Clock, TrendingUp } from "lucide-react";

export default function Dashboard() {
  const { user } = useStore();
  const [interviews, setInterviews] = useState([]);
  const [reports, setReports] = useState([]); 

  useEffect(() => {
    api.get("/api/interview/history").then((r) => setInterviews(r.data));
    api.get("/api/report/my-reports").then((r) => setReports(r.data));
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white pt-20">
      <Navbar />
      <div className="max-w-6xl mx-auto px-6 py-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-extrabold mb-2">Welcome, {user?.name} 👋</h1>
          <p className="text-gray-400 mb-10">Ready for your next AI interview?</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {[
            { label: "Interviews Done", value: interviews.length, icon: <Clock className="text-red-400" /> },
            { label: "Reports Generated", value: reports.length, icon: <FileText className="text-blue-400" /> },
            { label: "Avg Score", value: reports.length ? (reports.reduce((a, r) => a + (r.scores?.overall_score || 0), 0) / reports.length).toFixed(1) + "/10" : "N/A", icon: <TrendingUp className="text-green-400" /> },
          ].map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="glass p-6">
              <div className="flex items-center gap-3 mb-2">{s.icon}<span className="text-gray-400">{s.label}</span></div>
              <div className="text-4xl font-bold">{s.value}</div>
            </motion.div>
          ))}
        </div>

        <div className="flex gap-4 mb-10">
          <Link to="/resume-upload" className="flex items-center gap-2 px-6 py-3 bg-white/5 border border-gray-700 hover:border-red-500 rounded-xl font-semibold transition-all">
            <FileText size={18} /> Upload Resume
          </Link>
          <Link to="/role-select" className="flex items-center gap-2 px-6 py-3 bg-red-500 hover:bg-red-600 rounded-xl font-bold transition-all glow">
            <Play size={18} /> Start Interview
          </Link>
        </div>

        {reports.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold mb-4">Recent Reports</h2>
            <div className="space-y-3">
              {reports.slice(0, 5).map((r, i) => (
                <Link key={i} to={`/report/${r.interview_id}`} className="glass flex items-center justify-between p-5 hover:border-red-500/40 transition-all block">
                  <div>
                    <div className="font-bold">{r.role?.replace("_", " ").toUpperCase()}</div>
                    <div className="text-gray-400 text-sm">{r.generated_at?.slice(0, 10)}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-red-400">{r.scores?.overall_score}/10</div>
                    <div className={`text-sm font-semibold ${r.hiring_recommendation?.includes("Yes") ? "text-green-400" : "text-yellow-400"}`}>
                      {r.hiring_recommendation}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}