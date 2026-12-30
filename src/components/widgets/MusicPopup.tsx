import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, X } from "lucide-react";
import { useEffect, useState } from "react";

interface MusicPopupProps {
  isPlaying: boolean;
  toggleAudio: () => void;
}

export default function MusicPopup({ isPlaying, toggleAudio }: MusicPopupProps) {
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    if (isPlaying) setShowPopup(true);
  }, [isPlaying]);

  return (
    <AnimatePresence>
      {isPlaying && showPopup && (
        <motion.div
          drag
          dragMomentum={false}
          whileDrag={{ scale: 1.03, cursor: "grabbing" }}
          initial={{ opacity: 0, y: -16, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.94 }}
          transition={{ type: "spring", stiffness: 320, damping: 26 }}
          className="fixed top-[78px] sm:top-[82px] right-3.5 sm:right-6 z-50 select-none pointer-events-auto cursor-grab active:cursor-grabbing w-[236px] sm:w-[266px]"
        >
          <div className="relative rounded-full overflow-hidden shadow-xl border border-white/12 bg-[#18181b] flex items-center justify-between px-2.5 sm:px-3 py-1.5 sm:py-2 gap-2">
            {/* Vinyl disc */}
            <div className="relative flex-shrink-0" style={{ width: 34, height: 34 }}>
              <motion.div
                animate={isPlaying ? { rotate: 360 } : { rotate: 0 }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 rounded-full"
                style={{
                  background:
                    "conic-gradient(from 0deg, #1a1a1a, #2d2d2d, #111, #2d2d2d, #1a1a1a)",
                }}
              >
                <div className="absolute inset-[4px] rounded-full overflow-hidden">
                  <img
                    src="/Amazing.webp"
                    alt="Amazing"
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
              </motion.div>
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                <div className="w-1.5 h-1.5 rounded-full bg-zinc-900 border border-white/25" />
              </div>
            </div>

            {/* Track info */}
            <div className="flex-1 min-w-0 flex flex-col justify-center text-left pointer-events-none">
              <p className="font-bold text-[11.5px] text-white leading-tight truncate m-0">
                Amazing
              </p>
              <p className="text-[9.5px] text-zinc-400 truncate font-medium leading-tight mt-0.5 m-0">
                Rex Orange County
              </p>
            </div>

            {/* Equalizer bars */}
            <div className="flex items-end gap-[1.5px] h-2.5 flex-shrink-0 pointer-events-none mr-0.5">
              {[0.8, 0.6, 1, 0.7, 0.9].map((h, i) => (
                <motion.div
                  key={i}
                  className="w-[1.5px] rounded-full"
                  style={{ background: "var(--p-accent)" }}
                  animate={
                    isPlaying
                      ? { scaleY: [h * 0.4, h, h * 0.5, h * 0.8, h * 0.4] }
                      : { scaleY: 0.2 }
                  }
                  transition={{
                    duration: 0.6 + i * 0.1,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: i * 0.08,
                  }}
                  initial={{ height: 10, originY: 1 }}
                />
              ))}
            </div>

            {/* Play/Pause */}
            <button
              type="button"
              onClick={toggleAudio}
              className="flex items-center justify-center w-6 h-6 rounded-full transition-transform active:scale-95 flex-shrink-0 cursor-pointer"
              style={{
                background: "var(--p-accent-gradient)",
                color: "var(--p-accent-on)",
              }}
              aria-label={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? (
                <Pause size={9} fill="currentColor" />
              ) : (
                <Play size={9} fill="currentColor" className="ml-0.5" />
              )}
            </button>

            {/* Close */}
            <button
              type="button"
              onClick={() => setShowPopup(false)}
              className="w-5 h-5 rounded-full flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 transition-all flex-shrink-0 cursor-pointer"
              aria-label="Close"
            >
              <X size={10} strokeWidth={2.5} />
            </button>

            <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-white/10 overflow-hidden">
              <motion.div
                className="h-full"
                style={{ background: "var(--p-accent)" }}
                animate={isPlaying ? { width: ["0%", "100%"] } : {}}
                transition={{ duration: 213, ease: "linear", repeat: Infinity }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
