import { motion } from "framer-motion";

const EMOTION_COLORS = {
  happy: "#22c55e", neutral: "#6366f1", surprise: "#f59e0b",
  sad: "#3b82f6", fear: "#a855f7", angry: "#ef4444", disgust: "#84cc16",
};

export default function EmotionBar({ emotionData }) {
  const emotion = emotionData?.dominant_emotion || "neutral";
  const confidence = emotionData?.confidence_score || 50;
  const stress = emotionData?.stress_level || "Low";
  const eyeContact = emotionData?.eye_contact || false;

  return (
    <div className="glass p-4 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-gray-400 text-sm">Current Emotion</span>
        <motion.span key={emotion} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          className="font-bold capitalize text-sm px-3 py-1 rounded-full"
          style={{ color: EMOTION_COLORS[emotion], background: `${EMOTION_COLORS[emotion]}20` }}>
          {emotion}
        </motion.span>
      </div>

      <div>
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>Confidence</span><span>{confidence}%</span>
        </div>
        <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
          <motion.div animate={{ width: `${confidence}%` }} transition={{ duration: 0.5 }}
            className="h-full rounded-full"
            style={{ background: confidence > 60 ? "#22c55e" : confidence > 40 ? "#f59e0b" : "#ef4444" }} />
        </div>
      </div>

      <div className="flex gap-3 text-xs">
        <span className={`px-2 py-1 rounded ${stress === "Low" ? "bg-green-500/20 text-green-400" : stress === "High" ? "bg-red-500/20 text-red-400" : "bg-yellow-500/20 text-yellow-400"}`}>
          Stress: {stress}
        </span>
        <span className={`px-2 py-1 rounded ${eyeContact ? "bg-blue-500/20 text-blue-400" : "bg-gray-700 text-gray-400"}`}>
          {eyeContact ? "👁 Eye Contact" : "👁 Look at Camera"}
        </span>
      </div>
    </div>
  );
}