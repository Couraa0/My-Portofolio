import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Pause, Play, Music2 } from "lucide-react";

export function BioMusicPill() {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = new Audio("/Music.mp3");
    audio.loop = true;
    audio.volume = 0.45;
    audio.preload = "none";
    audioRef.current = audio;

    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, []);

  const toggleAudio = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  return (
    <button
      onClick={toggleAudio}
      aria-label={isPlaying ? "Pause music" : "Play background music"}
      title="Amazing — Rex Orange County"
      className={`group flex items-center gap-2 rounded-full pl-1.5 pr-3 py-1 border text-xs font-medium transition-all duration-300 ${
        isPlaying
          ? "shadow-sm"
          : "border-slate-200 dark:border-sky-400/25 bg-slate-50 dark:bg-slate-950/60 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 hover:border-blue-400/40"
      }`}
      style={
        isPlaying
          ? {
              borderColor: "rgba(16, 185, 129, 0.4)",
              backgroundColor: "rgba(16, 185, 129, 0.1)",
              color: "#10b981",
            }
          : undefined
      }
    >
      <div className="relative w-6 h-6 rounded-full overflow-hidden shrink-0 border border-border/60">
        <motion.img
          src="/Amazing.webp"
          alt="Amazing track art"
          animate={isPlaying ? { rotate: 360 } : { rotate: 0 }}
          transition={isPlaying ? { duration: 4, repeat: Infinity, ease: "linear" } : { duration: 0.3 }}
          className="w-full h-full object-cover"
        />
        <span className="absolute inset-0 flex items-center justify-center bg-black/35 text-white">
          {isPlaying ? <Pause size={10} /> : <Play size={10} className="ml-0.5" />}
        </span>
      </div>

      <span className="hidden sm:inline text-[11px] font-semibold tracking-tight max-w-[90px] truncate">
        {isPlaying ? "Amazing" : "Vibe"}
      </span>
      {!isPlaying && <Music2 size={12} className="sm:hidden" />}

      {isPlaying && (
        <span className="flex items-end gap-[2px] h-3">
          {[0.7, 1, 0.55].map((h, idx) => (
            <motion.span
              key={idx}
              className="w-[2px] rounded-full"
              style={{ backgroundColor: "#10b981" }}
              animate={{ height: ["30%", `${h * 100}%`, "35%"] }}
              transition={{ duration: 0.65 + idx * 0.12, repeat: Infinity, ease: "easeInOut" }}
            />
          ))}
        </span>
      )}
    </button>
  );
}
