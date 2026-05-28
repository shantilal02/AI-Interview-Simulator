import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import { Upload, FileText, CheckCircle } from "lucide-react";

export default function ResumeUpload() {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [skills, setSkills] = useState([]);
  const navigate = useNavigate();

  const handleFile = async (file) => {
    if (!file?.name.endsWith(".pdf")) return toast.error("Upload PDF only");
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await api.post("/api/resume/upload", fd);
      setSkills(res.data.skills || []);
      toast.success("Resume uploaded!");
    } catch {
      toast.error("Upload failed");
    }
    setUploading(false);
  };

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white pt-20">
      <Navbar />
      <div className="max-w-2xl mx-auto px-6 py-16">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-extrabold mb-3">Upload Your Resume</h1>
          <p className="text-gray-400 mb-10">AI will extract your skills and personalize your interview</p>
        </motion.div>

        <div onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)} onDrop={onDrop}
          className={`glass p-16 flex flex-col items-center justify-center cursor-pointer transition-all border-2 border-dashed ${dragging ? "border-red-500 bg-red-500/10" : "border-gray-700 hover:border-red-500/50"}`}>
          <input type="file" accept=".pdf" onChange={(e) => handleFile(e.target.files[0])} className="hidden" id="resume-input" />
          <label htmlFor="resume-input" className="cursor-pointer text-center">
            {uploading ? (
              <div className="text-red-400 animate-spin text-4xl">⟳</div>
            ) : (
              <>
                <Upload size={48} className="text-gray-500 mx-auto mb-4" />
                <p className="text-lg font-semibold mb-1">Drop PDF here or click to upload</p>
                <p className="text-gray-500 text-sm">Max 10MB • PDF only</p>
              </>
            )}
          </label>
        </div>

        {skills.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass p-6 mt-6">
            <div className="flex items-center gap-2 text-green-400 font-bold mb-4">
              <CheckCircle size={20} /> Skills Detected
            </div>
            <div className="flex flex-wrap gap-2">
              {skills.map((s, i) => (
                <span key={i} className="px-3 py-1 bg-red-500/20 border border-red-500/30 rounded-full text-sm text-red-300">{s}</span>
              ))}
            </div>
            <button onClick={() => navigate("/role-select")} className="mt-6 w-full py-3 bg-red-500 hover:bg-red-600 rounded-xl font-bold transition-all">
              Continue to Role Select →
            </button>
          </motion.div>
        )}

        {skills.length === 0 && (
          <button onClick={() => navigate("/role-select")} className="mt-6 w-full py-3 border border-gray-700 hover:border-red-500 rounded-xl font-semibold transition-all">
            Skip & Continue
          </button>
        )}
      </div>
    </div>
  );
}