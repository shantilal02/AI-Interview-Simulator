
import { useState, useRef, useCallback, useEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import WebcamFeed from "../components/WebcamFeed";
import EmotionBar from "../components/EmotionBar";
import {
  Mic, MicOff, Send, StopCircle,
  Brain, Volume2, VolumeX, SkipForward
} from "lucide-react";

const ROLE_TIMERS = {
  self_introduction: 90,
  hr: 90,
  python_developer: 120,
  java_developer: 120,
  frontend_developer: 120,
  backend_developer: 120,
  fullstack_developer: 120,
  data_analyst: 120,
  machine_learning: 120,
  devops_engineer: 120,
  system_design: 180,
  sql_database: 120,
};

export default function InterviewRoom() {
  const { id } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();

  const [question, setQuestion] = useState(state?.firstQuestion || "Loading question...");
  const [role] = useState(state?.role || "hr");
  const [answer, setAnswer] = useState("");
  const [qaCount, setQaCount] = useState(0);
  const [emotionData, setEmotionData] = useState({});
  const [recording, setRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const [voiceBotEnabled, setVoiceBotEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const totalTime = ROLE_TIMERS[role] || 120;
  const [timeLeft, setTimeLeft] = useState(totalTime);
  const [timerActive, setTimerActive] = useState(false);
  const answerTimerRef = useRef(null);

  const recognitionRef = useRef(null);
  const voiceTimerRef = useRef(null);
  const finalTranscriptRef = useRef("");
  const textareaRef = useRef(null);

  const handleEmotionUpdate = useCallback((data) => setEmotionData(data), []);

  // Auto-grow textarea
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 300) + "px";
  }, [answer]);

  // Timer helpers
  const getTimerColor = () => {
    const pct = timeLeft / totalTime;
    if (pct > 0.5) return "text-green-400";
    if (pct > 0.25) return "text-yellow-400";
    return "text-red-400 animate-pulse";
  };
  const getTimerBg = () => {
    const pct = timeLeft / totalTime;
    if (pct > 0.5) return "bg-green-500";
    if (pct > 0.25) return "bg-yellow-500";
    return "bg-red-500";
  };
  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  const startAnswerTimer = useCallback(() => {
    setTimeLeft(totalTime);
    setTimerActive(true);
    if (answerTimerRef.current) clearInterval(answerTimerRef.current);
    answerTimerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(answerTimerRef.current);
          setTimerActive(false);
          toast.error("Time is up! Skip or submit your answer.", { duration: 4000 });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [totalTime]);

  const stopAnswerTimer = useCallback(() => {
    if (answerTimerRef.current) clearInterval(answerTimerRef.current);
    setTimerActive(false);
    setTimeLeft(totalTime);
  }, [totalTime]);

  // TTS
   const speakQuestion = useCallback((text) => {
    if (!voiceBotEnabled || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();

    const utt = new SpeechSynthesisUtterance(text);
    utt.lang = "en-US";
    utt.rate = 0.88;
    utt.pitch = 1.15;   // slightly higher pitch for female voice
    utt.volume = 1.0;

    // Female voice select karo
    const setVoice = () => {
      const voices = window.speechSynthesis.getVoices();

      // Priority order: best female English voices
      const femaleVoice =
        voices.find(v => v.name === "Microsoft Zira - English (United States)") ||
        voices.find(v => v.name === "Google US English") ||
        voices.find(v => v.name.includes("Samantha")) ||
        voices.find(v => v.name.includes("Karen")) ||
        voices.find(v => v.name.includes("Moira")) ||
        voices.find(v => v.name.includes("Victoria")) ||
        voices.find(v =>
          v.lang.startsWith("en") &&
          v.name.toLowerCase().includes("female")
        ) ||
        voices.find(v =>
          v.lang.startsWith("en") &&
          (v.name.includes("Zira") || v.name.includes("Susan") || v.name.includes("Linda"))
        ) ||
        voices.find(v => v.lang.startsWith("en")); // fallback: any English voice

      if (femaleVoice) utt.voice = femaleVoice;
    };

    // Voices load hone ka wait karo (first time slow hota hai)
    if (window.speechSynthesis.getVoices().length === 0) {
      window.speechSynthesis.onvoiceschanged = () => {
        setVoice();
        window.speechSynthesis.speak(utt);
      };
    } else {
      setVoice();
      window.speechSynthesis.speak(utt);
    }

    utt.onstart = () => setIsSpeaking(true);
    utt.onend = () => { setIsSpeaking(false); startAnswerTimer(); };
    utt.onerror = () => { setIsSpeaking(false); startAnswerTimer(); };
  }, [voiceBotEnabled, startAnswerTimer]);

  useEffect(() => {
    if (question && question !== "Loading question...") {
      setAnswer("");
      stopAnswerTimer();
      speakQuestion(question);
    }
    return () => { window.speechSynthesis?.cancel(); };
  }, [question]);

  // Voice Recording
  const startRecording = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { toast.error("Voice not supported in this browser. Please type your answer."); return; }

    window.speechSynthesis?.cancel();
    setIsSpeaking(false);

    const recognition = new SR();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 3;

    finalTranscriptRef.current = "";

    recognition.onstart = () => {
      setRecording(true);
      setRecordingTime(0);
      voiceTimerRef.current = setInterval(() => {
        setRecordingTime((p) => p + 1);
      }, 1000);
      toast.success("Recording started — speak now", { duration: 2000 });
    };

    recognition.onresult = (event) => {
      let newFinal = "";
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          newFinal += result[0].transcript + " ";
        } else {
          interim += result[0].transcript;
        }
      }
      if (newFinal) finalTranscriptRef.current += newFinal;
      setAnswer((finalTranscriptRef.current + interim).trim());
    };

    recognition.onspeechend = () => {
      setTimeout(() => {
        if (recognitionRef.current) {
          try { recognitionRef.current.stop(); } catch {}
        }
      }, 1500);
    };

    recognition.onerror = (e) => {
      if (e.error === "no-speech") toast.error("No speech detected. Please try again.");
      else if (e.error === "not-allowed") toast.error("Microphone permission denied. Allow it in browser settings.");
      else if (e.error === "network") toast.error("Network error. Please check your connection.");
      else toast.error("Recording error: " + e.error);
      stopRecording();
    };

    recognition.onend = () => {
      if (finalTranscriptRef.current.trim()) setAnswer(finalTranscriptRef.current.trim());
      stopRecording();
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch (e) {
      toast.error("Could not start recording: " + e.message);
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {}
      recognitionRef.current = null;
    }
    if (voiceTimerRef.current) {
      clearInterval(voiceTimerRef.current);
      voiceTimerRef.current = null;
    }
    setRecording(false);
    setRecordingTime(0);
  };

  useEffect(() => {
    return () => {
      stopRecording();
      stopAnswerTimer();
      window.speechSynthesis?.cancel();
    };
  }, []);

  // Submit
  const submitAnswer = async () => {
    if (!answer.trim()) return toast.error("Please provide an answer before submitting.");
    stopAnswerTimer();
    stopRecording();
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
    setSubmitting(true);
    try {
      const res = await api.post(`/api/interview/${id}/answer`, {
        answer,
        question,
        emotion_data: emotionData,
        voice_data: {},
        time_taken: totalTime - timeLeft,
      });
      setChatHistory((prev) => [
        ...prev,
        { q: question, a: answer, eval: res.data.evaluation },
      ]);
      setQuestion(res.data.next_question);
      setAnswer("");
      setQaCount(res.data.qa_count);
    } catch {
      toast.error("Failed to submit answer. Please try again.");
    }
    setSubmitting(false);
  };

  // Skip
  const skipQuestion = async () => {
    stopAnswerTimer();
    stopRecording();
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
    setSubmitting(true);
    try {
      const res = await api.post(`/api/interview/${id}/skip`, { question });
      setChatHistory((prev) => [
        ...prev,
        { q: question, a: "(Skipped)", eval: { score: 0, feedback: "Question was skipped" }, skipped: true },
      ]);
      setQuestion(res.data.next_question);
      setAnswer("");
      setQaCount(res.data.qa_count);
      toast("Question skipped — score 0 recorded", { icon: "⏭️" });
    } catch {
      toast.error("Failed to skip. Please try again.");
    }
    setSubmitting(false);
  };

  const endInterview = async () => {
    stopRecording();
    stopAnswerTimer();
    window.speechSynthesis?.cancel();
    await api.post(`/api/interview/${id}/end`);
    await api.post(`/api/report/generate/${id}`);
    toast.success("Interview completed! Generating your report...");
    navigate(`/report/${id}`);
  };

  const toggleVoiceBot = () => {
    if (voiceBotEnabled) { window.speechSynthesis?.cancel(); setIsSpeaking(false); }
    else speakQuestion(question);
    setVoiceBotEnabled((p) => !p);
  };

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white pt-16">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left */}
        <div className="space-y-4">
          <WebcamFeed interviewId={id} onEmotionUpdate={handleEmotionUpdate} />
          <EmotionBar emotionData={emotionData} />
          <div className="glass p-4">
            <div className="text-gray-400 text-sm mb-2">Questions Answered</div>
            <div className="text-3xl font-bold text-red-400">{qaCount}</div>
          </div>
          <button onClick={toggleVoiceBot}
            className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold transition-all border ${
              voiceBotEnabled
                ? "bg-blue-600/20 border-blue-500/50 text-blue-300"
                : "bg-white/5 border-gray-700 text-gray-500"
            }`}>
            {voiceBotEnabled
              ? <><Volume2 size={18} />{isSpeaking ? "Speaking..." : "Voice Bot ON"}</>
              : <><VolumeX size={18} />Voice Bot OFF</>}
          </button>
          <button onClick={endInterview}
            className="w-full flex items-center justify-center gap-2 py-3 bg-gray-800 hover:bg-red-900 border border-red-500/30 rounded-xl font-semibold transition-all">
            <StopCircle size={18} /> End Interview & Get Report
          </button>
        </div>

        {/* Right */}
        <div className="lg:col-span-2 flex flex-col gap-4">

          {/* Question */}
          <motion.div key={question} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass p-6">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-red-400 font-bold">
                <Brain size={20} /> AI Interviewer
              </div>
              {isSpeaking && (
                <div className="flex items-center gap-1 text-blue-400 text-xs animate-pulse">
                  <Volume2 size={14} /> Speaking...
                </div>
              )}
            </div>
            <p className="text-lg font-medium leading-relaxed mb-4">{question}</p>

            {(timerActive || timeLeft === 0) && (
              <div className="mt-2">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-gray-400">Answer Time</span>
                  <span className={`text-sm font-bold font-mono ${getTimerColor()}`}>
                    {formatTime(timeLeft)}
                  </span>
                </div>
                <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className={`h-2 rounded-full transition-all duration-1000 ${getTimerBg()}`}
                    style={{ width: `${(timeLeft / totalTime) * 100}%` }}
                  />
                </div>
                {timeLeft === 0 && (
                  <p className="text-xs text-red-400 mt-1 animate-pulse">
                    Time is up! Skip or submit your answer.
                  </p>
                )}
              </div>
            )}
          </motion.div>

          {/* Chat history */}
          <div className="flex-1 space-y-3 max-h-56 overflow-y-auto">
            <AnimatePresence>
              {chatHistory.map((item, i) => (
                <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className={`glass p-4 text-sm ${item.skipped ? "opacity-60" : ""}`}>
                  <div className="text-red-400 font-semibold mb-1">Q: {item.q}</div>
                  <div className={`mb-2 ${item.skipped ? "text-gray-500 italic" : "text-gray-300"}`}>
                    A: {item.a}
                  </div>
                  {item.eval && (
                    <div className="flex items-center gap-3">
                      <span className={`font-bold ${item.skipped ? "text-gray-500" : "text-green-400"}`}>
                        Score: {item.eval.score}/10
                      </span>
                      <span className="text-gray-400 text-xs">{item.eval.feedback}</span>
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Answer input */}
          <div className="glass p-4 space-y-3">
            {recording && (
              <div className="flex items-center gap-2 px-3 py-2 bg-red-500/10 border border-red-500/30 rounded-lg">
                <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <span className="text-red-400 text-xs font-medium">
                  Recording... {recordingTime}s — keep speaking, everything is being captured
                </span>
              </div>
            )}

            <textarea
              ref={textareaRef}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Type your answer or press Record and speak..."
              style={{ minHeight: "100px", maxHeight: "300px", overflowY: "auto" }}
              className="w-full bg-transparent outline-none resize-none text-gray-200 placeholder-gray-600 leading-relaxed"
            />

            {answer.trim() && (
              <div className="text-xs text-gray-500 text-right">
                {answer.trim().split(/\s+/).length} words
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={recording ? stopRecording : startRecording}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold transition-all ${
                  recording ? "bg-red-600 animate-pulse" : "bg-white/10 hover:bg-white/20"
                }`}>
                {recording
                  ? <><MicOff size={18} /> Stop</>
                  : <><Mic size={18} /> Record</>}
              </button>

              <button onClick={skipQuestion} disabled={submitting}
                className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-xl font-semibold transition-all disabled:opacity-40">
                <SkipForward size={18} /> Skip
              </button>

              <button onClick={submitAnswer} disabled={submitting || !answer.trim()}
                className="flex-1 flex items-center justify-center gap-2 py-2 bg-red-500 hover:bg-red-600 rounded-xl font-bold transition-all disabled:opacity-40">
                <Send size={18} />
                {submitting ? "Submitting..." : "Submit Answer"}
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}