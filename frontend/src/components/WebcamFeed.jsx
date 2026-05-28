import { useEffect, useRef, useState, useCallback } from "react";
import toast from "react-hot-toast";
import api from "../api/axios";
import { Camera, CameraOff } from "lucide-react";

export default function WebcamFeed({ interviewId, onEmotionUpdate }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const [active, setActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  // FIX: video element tayaar hone ke baad hi stream attach karo
  const attachStream = useCallback((mediaStream) => {
    const video = videoRef.current;
    if (!video) return;

    video.srcObject = mediaStream;

    // FIX: onloadedmetadata event ke baad play() call karo
    video.onloadedmetadata = () => {
      video.play()
        .then(() => {
          setVideoReady(true);
        })
        .catch((err) => {
          console.error("Video play error:", err);
        });
    };
  }, []);

  const startWebcam = async () => {
    try {
      setLoading(true);

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 320 },
          height: { ideal: 240 },
          facingMode: "user",
        },
        audio: false,
      });

      streamRef.current = mediaStream;
      setActive(true);

      // FIX: state update ke baad ref available hoga, setTimeout se ensure karo
      setTimeout(() => {
        attachStream(mediaStream);
      }, 100);

      toast.success("Camera enabled");
    } catch (error) {
      console.error("Camera error:", error);
      toast.error("Camera access denied");
    } finally {
      setLoading(false);
    }
  };

  const stopWebcam = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setActive(false);
    setVideoReady(false);
    toast.success("Camera turned off");
  };

  // Emotion detection loop
  useEffect(() => {
    if (!active || !videoReady) return;

    const interval = setInterval(async () => {
      try {
        const video = videoRef.current;
        const canvas = canvasRef.current;

        if (!video || !canvas || video.readyState < 2) return;

        const ctx = canvas.getContext("2d");
        canvas.width = 320;
        canvas.height = 240;
        ctx.drawImage(video, 0, 0, 320, 240);

        const imageData = canvas.toDataURL("image/jpeg", 0.5);

        const res = await api.post("/api/emotion/analyze", { image: imageData });

        if (res.data && onEmotionUpdate) {
          onEmotionUpdate(res.data);
        }
      } catch {
        // silently ignore
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [active, videoReady, onEmotionUpdate]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  return (
    <div className="glass overflow-hidden border border-red-500/10">
      <div className="relative aspect-video bg-black flex items-center justify-center">

        {/* FIX: video hamesha DOM mein rahega, sirf visibility toggle hogi */}
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          style={{ display: active ? "block" : "none" }}
          className="w-full h-full object-cover"
        />

        {!active && (
          <div className="flex flex-col items-center gap-3 text-gray-500">
            <CameraOff size={42} />
            <span className="text-sm">Camera Off</span>
          </div>
        )}

        <canvas ref={canvasRef} className="hidden" />

        {active && videoReady && (
          <div className="absolute top-3 left-3 flex items-center gap-2 bg-black/50 px-2 py-1 rounded-lg">
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-xs text-white">LIVE</span>
          </div>
        )}

      </div>

      <div className="p-3">
        <button
          onClick={active ? stopWebcam : startWebcam}
          disabled={loading}
          className={`w-full flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-semibold transition-all ${
            active
              ? "bg-red-500/20 border border-red-500/40 text-red-400 hover:bg-red-500/30"
              : "bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10"
          }`}
        >
          {loading ? (
            "Loading..."
          ) : active ? (
            <><CameraOff size={16} /> Turn Off Camera</>
          ) : (
            <><Camera size={16} /> Enable Camera</>
          )}
        </button>
      </div>
    </div>
  );
}