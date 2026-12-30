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
      type="button"
      onClick={toggleAudio}
      aria-label={isPlaying ? "Pause music" : "Play background music"}
      title="Amazing — Rex Orange County"
      className={`group flex items-center gap-1.5 sm:gap-2 rounded-full pl-1 pr-2 sm:pl-1.5 sm:pr-3 h-7 sm:h-8 border text-xs font-bold transition-all duration-200 cursor-pointer shrink-0 ${
        isPlaying
          ? "studio-badge-accent"
          : "border-border bg-secondary text-foreground hover:bg-muted"
      }`}
    >
      <div className="relative w-5 h-5 sm:w-6 sm:h-6 rounded-full overflow-hidden shrink-0 border border-border">
        <motion.img
          src="/Amazing.webp"
          alt="Amazing track art"
          animate={isPlaying ? { rotate: 360 } : { rotate: 0 }}
          transition={
            isPlaying
              ? { duration: 4, repeat: Infinity, ease: "linear" }
              : { duration: 0.3 }
          }
          className="w-full h-full object-cover"
        />
        <span className="absolute inset-0 flex items-center justify-center bg-black/35 text-white">
          {isPlaying ? <Pause size={9} /> : <Play size={9} className="ml-0.5" />}
        </span>
      </div>

      <span className="hidden sm:inline text-[11px] font-bold tracking-tight max-w-[90px] truncate">
        {isPlaying ? "Amazing" : "Vibe"}
      </span>
      {!isPlaying && <Music2 size={11} className="sm:hidden" />}

      {isPlaying && (
        <span className="flex items-end gap-[2px] h-3">
          {[0.7, 1, 0.55].map((h, idx) => (
            <motion.span
              key={idx}
              className="w-[2px] rounded-full"
              style={{ backgroundColor: "var(--p-accent)" }}
              animate={{ height: ["30%", `${h * 100}%`, "35%"] }}
              transition={{
                duration: 0.65 + idx * 0.12,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          ))}
        </span>
      )}
    </button>
  );
}
