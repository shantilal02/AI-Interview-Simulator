import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip } from "recharts";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import { Download, Home, TrendingUp, CheckCircle, AlertCircle, Lightbulb, Target } from "lucide-react";

export default function ReportPage() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    api.get(`/api/report/my-reports`).then((r) => {
      const found = r.data.find((rp) => rp.interview_id === id);
      if (found) setReport(found);
      else api.post(`/api/report/generate/${id}`).then((res) => setReport(res.data));
    });
  }, [id]);

  const downloadPDF = async () => {
    setDownloading(true);
    try {
      const res = await api.get(`/api/report/pdf/${id}`, { responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `interview_report_${id}.pdf`;
      a.click();
    } catch { }
    setDownloading(false);
  };

  if (!report) return (
    <div className="min-h-screen bg-[#0a0a1a] flex items-center justify-center text-white">
      <div className="text-center">
        <div className="text-4xl animate-spin mb-4">⟳</div>
        <p>Generating your AI report...</p>
      </div>
    </div>
  );

  const scores = report.scores || {};
  const radarData = [
    { subject: "Technical", value: scores.technical_score || 0 },
    { subject: "Communication", value: scores.communication_score || 0 },
    { subject: "Confidence", value: scores.confidence_score || 0 },
    { subject: "Emotional", value: scores.emotional_stability || 0 },
    { subject: "Eye Contact", value: scores.eye_contact_score || 0 },
  ];

  const recColor = report.hiring_recommendation?.includes("Yes") ? "text-green-400" :
    report.hiring_recommendation === "No" ? "text-red-400" : "text-yellow-400";

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white pt-20">
      <Navbar />
      <div className="max-w-6xl mx-auto px-6 py-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-4xl font-extrabold mb-2">Interview Report</h1>
            <p className="text-gray-400 capitalize">{report.role?.replace("_", " ")} • {report.generated_at?.slice(0, 10)}</p>
          </div>
          <div className="flex gap-3">
            <Link to="/dashboard" className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-xl hover:bg-white/10 transition-all">
              <Home size={16} /> Dashboard
            </Link>
            <button onClick={downloadPDF} disabled={downloading}
              className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 rounded-xl font-semibold transition-all">
              <Download size={16} /> {downloading ? "Downloading..." : "Download PDF"}
            </button>
          </div>
        </motion.div>

        {/* Overall Score + Recommendation */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="glass p-8 text-center col-span-1">
            <div className="text-6xl font-extrabold text-red-400 mb-2">{scores.overall_score}/10</div>
            <div className="text-gray-400">Overall Score</div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }} className="glass p-8 text-center col-span-2">
            <div className={`text-4xl font-extrabold ${recColor} mb-2`}>{report.hiring_recommendation}</div>
            <div className="text-gray-400 mb-4">Hiring Recommendation</div>
            <p className="text-gray-300 leading-relaxed">{report.summary}</p>
          </motion.div>
        </div>

        {/* Radar Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="glass p-6">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><TrendingUp size={20} className="text-red-400" /> Score Breakdown</h2>
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#333" />
                <PolarAngleAxis dataKey="subject" stroke="#888" tick={{ fontSize: 12 }} />
                <Radar name="Score" dataKey="value" stroke="#e94560" fill="#e94560" fillOpacity={0.2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="glass p-6">
            <h2 className="text-xl font-bold mb-4">Detailed Scores</h2>
            <div className="space-y-4">
              {radarData.map((item) => (
                <div key={item.subject}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400">{item.subject}</span>
                    <span className="font-bold">{item.value?.toFixed(1)}/10</span>
                  </div>
                  <div className="h-2 bg-gray-800 rounded-full">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${item.value * 10}%` }} transition={{ duration: 0.8, delay: 0.3 }}
                      className="h-full rounded-full bg-gradient-to-r from-red-500 to-orange-400" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Strengths, Weaknesses, Suggestions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {[
            { title: "Strengths", items: report.strengths, icon: <CheckCircle size={18} className="text-green-400" />, color: "green" },
            { title: "Weaknesses", items: report.weaknesses, icon: <AlertCircle size={18} className="text-red-400" />, color: "red" },
            { title: "Suggestions", items: report.suggestions, icon: <Lightbulb size={18} className="text-yellow-400" />, color: "yellow" },
          ].map(({ title, items, icon, color }) => (
            <motion.div key={title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass p-6">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2">{icon} {title}</h3>
              <ul className="space-y-2">
                {(items || []).map((item, i) => (
                  <li key={i} className={`text-sm text-gray-300 flex gap-2`}>
                    <span className={`text-${color}-400 mt-0.5`}>•</span> {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        {/* Skill Gaps */}
        {report.skill_gaps?.length > 0 && (
          <div className="glass p-6">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><Target size={18} className="text-purple-400" /> Skill Gaps to Fill</h3>
            <div className="flex flex-wrap gap-3">
              {report.skill_gaps.map((sg, i) => (
                <span key={i} className="px-4 py-2 bg-purple-500/20 border border-purple-500/30 rounded-full text-purple-300 text-sm">{sg}</span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}