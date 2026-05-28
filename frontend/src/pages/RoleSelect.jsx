// import { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { motion } from "framer-motion";
// import toast from "react-hot-toast";
// import api from "../api/axios";
// import useStore from "../store/useStore";
// import Navbar from "../components/Navbar";
// import { Code, BarChart2, Coffee, Users } from "lucide-react";

// const ROLES = [
//   { id: "python_developer", label: "Python Developer", icon: <Code size={32} />, color: "from-blue-500 to-cyan-500", desc: "OOP, APIs, Django, FastAPI, Algorithms" },
//   { id: "data_analyst", label: "Data Analyst", icon: <BarChart2 size={32} />, color: "from-purple-500 to-pink-500", desc: "SQL, Pandas, Power BI, Statistics" },
//   { id: "java_developer", label: "Java Developer", icon: <Coffee size={32} />, color: "from-orange-500 to-red-500", desc: "Spring Boot, OOP, Microservices, JVM" },
//   { id: "hr", label: "HR Round", icon: <Users size={32} />, color: "from-green-500 to-teal-500", desc: "Behavioral, STAR, Culture Fit, Communication" },
// ];

// const DIFFICULTIES = ["easy", "medium", "hard"];

// export default function RoleSelect() {
//   const [role, setRole] = useState(null);
//   const [difficulty, setDifficulty] = useState("medium");
//   const [loading, setLoading] = useState(false);
//   const { setInterview } = useStore();
//   const navigate = useNavigate();

//   const startInterview = async () => {
//     if (!role) return toast.error("Select a role");
//     setLoading(true);
//     try {
//       const res = await api.post("/api/interview/start", { role, difficulty });
//       setInterview(res.data.interview_id, role);
//       navigate(`/interview/${res.data.interview_id}`, { state: { firstQuestion: res.data.question } });
//     } catch {
//       toast.error("Failed to start");
//     }
//     setLoading(false);
//   };

//   return (
//     <div className="min-h-screen bg-[#0a0a1a] text-white pt-20">
//       <Navbar />
//       <div className="max-w-4xl mx-auto px-6 py-12">
//         <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
//           <h1 className="text-4xl font-extrabold mb-2">Choose Interview Role</h1>
//           <p className="text-gray-400 mb-10">Select the domain you want to be interviewed for</p>
//         </motion.div>

//         <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
//           {ROLES.map((r, i) => (
//             <motion.button key={r.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
//               onClick={() => setRole(r.id)}
//               className={`glass p-6 text-left transition-all border-2 ${role === r.id ? "border-red-500 bg-red-500/10" : "border-transparent hover:border-gray-600"}`}>
//               <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${r.color} mb-4`}>{r.icon}</div>
//               <h3 className="text-xl font-bold mb-1">{r.label}</h3>
//               <p className="text-gray-400 text-sm">{r.desc}</p>
//             </motion.button>
//           ))}
//         </div>

//         <div className="glass p-6 mb-6">
//           <h3 className="font-bold mb-3">Difficulty Level</h3>
//           <div className="flex gap-3">
//             {DIFFICULTIES.map((d) => (
//               <button key={d} onClick={() => setDifficulty(d)}
//                 className={`px-5 py-2 rounded-lg font-semibold capitalize transition-all ${difficulty === d ? "bg-red-500 text-white" : "bg-white/5 text-gray-400 hover:bg-white/10"}`}>
//                 {d}
//               </button>
//             ))}
//           </div>
//         </div>

//         <button onClick={startInterview} disabled={!role || loading}
//           className="w-full py-4 bg-red-500 hover:bg-red-600 rounded-xl font-bold text-xl transition-all disabled:opacity-40 glow">
//           {loading ? "Starting..." : "🚀 Start AI Interview"}
//         </button>
//       </div>
//     </div>
//   );
// }c:\Users\shant\Downloads\RoleSelect.jsx

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import api from "../api/axios";
import useStore from "../store/useStore";
import Navbar from "../components/Navbar";
import {
  Code, BarChart2, Coffee, Users,
  Globe, Server, Layers, Settings, Brain, Database,
} from "lucide-react";

const ROLES = [
  { id: "self_introduction", label: "Self Introduction", icon: <Users size={28} />, color: "from-yellow-500 to-amber-500", desc: "Introduce yourself, background, goals, strengths" },
  { id: "hr", label: "HR Round", icon: <Users size={28} />, color: "from-green-500 to-teal-500", desc: "Behavioral, STAR method, culture fit" },
  { id: "python_developer", label: "Python Developer", icon: <Code size={28} />, color: "from-blue-500 to-cyan-500", desc: "OOP, APIs, Django, FastAPI, Algorithms" },
  { id: "java_developer", label: "Java Developer", icon: <Coffee size={28} />, color: "from-orange-500 to-red-500", desc: "Spring Boot, OOP, Microservices, JVM" },
  { id: "frontend_developer", label: "Frontend Developer", icon: <Globe size={28} />, color: "from-pink-500 to-rose-500", desc: "React, JavaScript, CSS, Performance" },
  { id: "backend_developer", label: "Backend Developer", icon: <Server size={28} />, color: "from-indigo-500 to-blue-600", desc: "APIs, Auth, Databases, Caching" },
  { id: "fullstack_developer", label: "Full Stack", icon: <Layers size={28} />, color: "from-violet-500 to-purple-600", desc: "Frontend + Backend + Deployment" },
  { id: "data_analyst", label: "Data Analyst", icon: <BarChart2 size={28} />, color: "from-purple-500 to-pink-500", desc: "SQL, Pandas, Power BI, Statistics" },
  { id: "machine_learning", label: "Machine Learning", icon: <Brain size={28} />, color: "from-cyan-500 to-teal-500", desc: "ML, Neural Networks, PyTorch, sklearn" },
  { id: "devops_engineer", label: "DevOps", icon: <Settings size={28} />, color: "from-gray-500 to-slate-600", desc: "Docker, Kubernetes, CI/CD, Cloud" },
  { id: "system_design", label: "System Design", icon: <Layers size={28} />, color: "from-red-500 to-orange-500", desc: "Scalability, Architecture, Load Balancing" },
  { id: "sql_database", label: "SQL / Database", icon: <Database size={28} />, color: "from-lime-500 to-green-600", desc: "SQL Queries, Joins, Indexes, Optimization" },
];

const DIFFICULTIES = ["easy", "medium", "hard"];

export default function RoleSelect() {
  const [role, setRole] = useState(null);
  const [difficulty, setDifficulty] = useState("medium");
  const [loading, setLoading] = useState(false);
  const { setInterview } = useStore();
  const navigate = useNavigate();

  const startInterview = async () => {
    if (!role) return toast.error("Pehle ek role select karo");
    setLoading(true);
    try {
      const res = await api.post("/api/interview/start", { role, difficulty });
      setInterview(res.data.interview_id, role);
      navigate(`/interview/${res.data.interview_id}`, {
        state: { firstQuestion: res.data.question, role: role  },
      });
    } catch {
      toast.error("Failed to start interview");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white pt-20">
      <Navbar />
      <div className="max-w-5xl mx-auto px-6 py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-extrabold mb-2">Choose Interview Role</h1>
          <p className="text-gray-400 mb-10">Jis domain ka interview dena hai woh select karo</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {ROLES.map((r, i) => (
            <motion.button
              key={r.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => setRole(r.id)}
              className={`glass p-5 text-left transition-all border-2 ${
                role === r.id
                  ? "border-red-500 bg-red-500/10"
                  : "border-transparent hover:border-gray-600"
              }`}
            >
              <div className={`inline-flex p-2.5 rounded-xl bg-gradient-to-br ${r.color} mb-3`}>
                {r.icon}
              </div>
              <h3 className="text-base font-bold mb-1">{r.label}</h3>
              <p className="text-gray-400 text-xs">{r.desc}</p>
            </motion.button>
          ))}
        </div>

        <div className="glass p-6 mb-6">
          <h3 className="font-bold mb-3">Difficulty Level</h3>
          <div className="flex gap-3">
            {DIFFICULTIES.map((d) => (
              <button
                key={d}
                onClick={() => setDifficulty(d)}
                className={`px-5 py-2 rounded-lg font-semibold capitalize transition-all ${
                  difficulty === d
                    ? "bg-red-500 text-white"
                    : "bg-white/5 text-gray-400 hover:bg-white/10"
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={startInterview}
          disabled={!role || loading}
          className="w-full py-4 bg-red-500 hover:bg-red-600 rounded-xl font-bold text-xl transition-all disabled:opacity-40"
        >
          {loading ? "Starting..." : "🚀 Start AI Interview"}
        </button>
      </div>
    </div>
  );
}