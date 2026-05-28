import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Brain, Eye, Mic, FileText, TrendingUp, Award,
  ArrowRight, ChevronRight, Sparkles
} from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "AI Interviewer",
    desc: "Dynamic questions powered by DeepSeek & Llama",
    detail: "Resume-based questions, follow-ups, difficulty levels",
    color: "from-pink-500/20 to-pink-600/5",
    border: "hover:border-pink-500/50",
    iconBg: "bg-pink-500/15",
    iconColor: "text-pink-400",
    action: "Start Interview",
    link: "/role-select",
    badge: "AI Powered",
  },
  {
    icon: Eye,
    title: "Emotion Detection",
    desc: "Real-time facial emotion & stress analysis",
    detail: "Happy, Nervous, Angry, Fear, Neutral, Confident",
    color: "from-blue-500/20 to-blue-600/5",
    border: "hover:border-blue-500/50",
    iconBg: "bg-blue-500/15",
    iconColor: "text-blue-400",
    action: "Try Live",
    link: "/role-select",
    badge: "Real-time",
  },
  {
    icon: Mic,
    title: "Voice Analysis",
    desc: "Speaking speed, fillers & confidence detection",
    detail: "WPM tracking, filler words (umm, like, basically)",
    color: "from-violet-500/20 to-violet-600/5",
    border: "hover:border-violet-500/50",
    iconBg: "bg-violet-500/15",
    iconColor: "text-violet-400",
    action: "Start Interview",
    link: "/role-select",
    badge: "Whisper AI",
  },
  {
    icon: FileText,
    title: "Resume RAG",
    desc: "AI reads your resume & asks tailored questions",
    detail: "FAISS vector search, semantic embeddings",
    color: "from-emerald-500/20 to-emerald-600/5",
    border: "hover:border-emerald-500/50",
    iconBg: "bg-emerald-500/15",
    iconColor: "text-emerald-400",
    action: "Upload Resume",
    link: "/resume-upload",
    badge: "RAG System",
  },
  {
    icon: TrendingUp,
    title: "AI Scoring",
    desc: "5-dimension scoring with skill gap analysis",
    detail: "Technical, Communication, Confidence, Emotion, Eye Contact",
    color: "from-amber-500/20 to-amber-600/5",
    border: "hover:border-amber-500/50",
    iconBg: "bg-amber-500/15",
    iconColor: "text-amber-400",
    action: "See Dashboard",
    link: "/dashboard",
    badge: "5D Score",
  },
  {
    icon: Award,
    title: "PDF Report",
    desc: "Detailed feedback report with hiring recommendation",
    detail: "Strengths, weaknesses, suggestions, skill gaps",
    color: "from-cyan-500/20 to-cyan-600/5",
    border: "hover:border-cyan-500/50",
    iconBg: "bg-cyan-500/15",
    iconColor: "text-cyan-400",
    action: "View Sample",
    link: "/dashboard",
    badge: "Auto-Generated",
  },
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};
const item = {
  hidden: { opacity: 0, y: 28 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

export default function Home() {
  const navigate  = useNavigate();
  const token     = localStorage.getItem("token");

  const handleFeatureClick = (link) => {
    if (token) {
      navigate(link);
    } else {
      navigate("/register");
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a14] text-white overflow-hidden">

      {/* ── ambient blobs ───────────────────────────────────────── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10rem] left-[-8rem] w-[500px] h-[500px]
                        bg-pink-600/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-8rem] right-[-6rem] w-[420px] h-[420px]
                        bg-violet-600/10 rounded-full blur-[100px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                        w-[300px] h-[300px] bg-blue-600/5 rounded-full blur-[80px]" />
      </div>

      {/* ── navbar ──────────────────────────────────────────────── */}
      <nav className="relative z-10 flex items-center justify-between
                      px-6 md:px-12 py-5 border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-pink-600 flex items-center justify-center">
            <Brain size={17} className="text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight">InterviewAI</span>
        </div>
        <div className="flex items-center gap-3">
          {token ? (
            <Link to="/dashboard"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl
                         bg-pink-600 hover:bg-pink-700 text-sm font-semibold
                         transition-all">
              Dashboard <ChevronRight size={15} />
            </Link>
          ) : (
            <>
              <Link to="/login"
                className="px-4 py-2 rounded-xl text-sm text-gray-400
                           hover:text-white transition-colors">
                Sign In
              </Link>
              <Link to="/register"
                className="px-4 py-2 rounded-xl bg-pink-600 hover:bg-pink-700
                           text-sm font-semibold transition-all">
                Get Started
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* ── hero ────────────────────────────────────────────────── */}
      <section className="relative z-10 flex flex-col items-center
                          text-center px-6 pt-20 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full
                          bg-pink-500/10 border border-pink-500/25
                          text-pink-400 text-sm font-medium mb-7">
            <Sparkles size={14} /> AI-Powered Interview Simulator
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold mb-6 leading-tight
                         bg-gradient-to-br from-white via-gray-200 to-gray-500
                         bg-clip-text text-transparent">
            Ace Your<br />Next Interview
          </h1>

          <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            Practice with AI. Get real-time emotion analysis, voice feedback,
            confidence scores and a complete performance report.
          </p>

          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link to={token ? "/role-select" : "/register"}
              className="flex items-center gap-2 px-7 py-3.5 rounded-xl
                         bg-pink-600 hover:bg-pink-700 font-bold text-base
                         transition-all active:scale-95 shadow-lg shadow-pink-600/20">
              Start Free Interview <ArrowRight size={18} />
            </Link>
            <Link to={token ? "/dashboard" : "/login"}
              className="px-7 py-3.5 rounded-xl border border-white/10
                         hover:border-white/25 font-semibold text-gray-300
                         hover:text-white text-base transition-all">
              {token ? "My Dashboard" : "Sign In"}
            </Link>
          </div>
        </motion.div>

        {/* stats strip */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex items-center gap-8 mt-14 flex-wrap justify-center"
        >
          {[
            { n: "10+", label: "AI Models" },
            { n: "5",   label: "Score Dimensions" },
            { n: "4",   label: "Interview Roles" },
            { n: "∞",   label: "Practice Sessions" },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-2xl font-extrabold text-pink-400">{s.n}</div>
              <div className="text-xs text-gray-500 mt-0.5">{s.label}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* ── features grid ───────────────────────────────────────── */}
      <section className="relative z-10 px-6 md:px-12 pb-24 max-w-6xl mx-auto">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-3xl md:text-4xl font-bold text-center mb-3"
        >
          Everything You Need
        </motion.h2>
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="text-gray-500 text-center mb-12"
        >
          Click on any feature to navigate directly to it
        </motion.p>

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                variants={item}
                onClick={() => handleFeatureClick(f.link)}
                className={`
                  group relative cursor-pointer rounded-2xl p-6
                  bg-[#13131f] border border-white/5
                  ${f.border}
                  transition-all duration-300
                  hover:-translate-y-1 hover:shadow-xl hover:shadow-black/30
                  active:scale-[0.98]
                `}
              >
                {/* gradient bg on hover */}
                <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br
                                 ${f.color} opacity-0 group-hover:opacity-100
                                 transition-opacity duration-300`} />

                <div className="relative z-10">
                  {/* top row: icon + badge */}
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-11 h-11 rounded-xl ${f.iconBg}
                                     flex items-center justify-center
                                     group-hover:scale-110 transition-transform duration-300`}>
                      <Icon size={22} className={f.iconColor} />
                    </div>
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full
                                      ${f.iconBg} ${f.iconColor} border border-current/20`}>
                      {f.badge}
                    </span>
                  </div>

                  {/* title */}
                  <h3 className="text-lg font-bold text-white mb-1.5">{f.title}</h3>

                  {/* desc */}
                  <p className="text-gray-400 text-sm leading-relaxed mb-2">{f.desc}</p>

                  {/* detail — shows on hover */}
                  <p className="text-gray-600 text-xs leading-relaxed mb-4
                                group-hover:text-gray-500 transition-colors">
                    {f.detail}
                  </p>

                  {/* CTA */}
                  <div className={`flex items-center gap-1.5 text-sm font-semibold
                                   ${f.iconColor} opacity-0 group-hover:opacity-100
                                   translate-y-1 group-hover:translate-y-0
                                   transition-all duration-300`}>
                    {f.action} <ArrowRight size={15} />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      {/* ── how it works ────────────────────────────────────────── */}
      <section className="relative z-10 px-6 md:px-12 pb-24 max-w-4xl mx-auto">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-3xl font-bold text-center mb-12"
        >
          How It Works
        </motion.h2>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { n: "01", title: "Create Account",   desc: "Sign up for free and upload your resume" },
            { n: "02", title: "Choose a Role",    desc: "Select Python, Data, Java, HR, or custom paths" },
            { n: "03", title: "Take Interview",   desc: "Answer AI questions with your webcam and mic on" },
            { n: "04", title: "Get Insights",     desc: "Download your detailed PDF performance report" },
          ].map((step, i) => (
            <motion.div
              key={step.n}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="relative"
            >
              {i < 3 && (
                <div className="hidden md:block absolute top-6 left-full
                                w-full h-px bg-gradient-to-r
                                from-pink-500/30 to-transparent z-0" />
              )}
              <div className="bg-[#13131f] border border-white/5 rounded-2xl p-5 relative z-10">
                <div className="text-3xl font-black text-pink-500/30 mb-3">{step.n}</div>
                <div className="font-bold text-white mb-1">{step.title}</div>
                <div className="text-gray-500 text-sm">{step.desc}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── final CTA ───────────────────────────────────────────── */}
      <section className="relative z-10 px-6 pb-20 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto bg-gradient-to-br from-pink-600/20 to-violet-600/10
                     border border-pink-500/20 rounded-3xl p-10"
        >
          <h2 className="text-3xl font-extrabold mb-3">Get Started Today</h2>
          <p className="text-gray-400 mb-8">
            Completely free — no credit card required
          </p>
          <Link to={token ? "/role-select" : "/register"}
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl
                       bg-pink-600 hover:bg-pink-700 font-bold text-lg
                       transition-all active:scale-95">
            {token ? "Start Your Interview" : "Create Free Account"}
            <ArrowRight size={20} />
          </Link>
        </motion.div>
      </section>

      {/* footer */}
      <footer className="relative z-10 border-t border-white/5 py-6 text-center">
        <p className="text-gray-600 text-sm">
          Built with FastAPI · React · MongoDB · DeepSeek AI
        </p>
      </footer>
    </div>
  );
}