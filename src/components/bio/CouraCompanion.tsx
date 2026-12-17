import { motion, AnimatePresence } from "framer-motion";
import { Sparkles } from "lucide-react";
import type { MascotMood } from "@/data/bioLinks";

interface CouraCompanionProps {
  mood: MascotMood;
  onPoke: () => void;
  pokeCount: number;
}

export function CouraCompanion({ mood, onPoke, pokeCount }: CouraCompanionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.25 }}
      className="relative mt-4"
    >
      <div
        onClick={onPoke}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onPoke();
          }
        }}
        title="Klik Coura untuk melihat fun fact!"
        className="group relative flex items-center gap-3.5 rounded-2xl p-3 sm:p-3.5 cursor-pointer select-none border border-white/80 dark:border-sky-400/20 bg-white/60 dark:bg-slate-950/60 backdrop-blur-xl hover:bg-white/80 dark:hover:bg-slate-950/80 transition-all duration-300"
        style={{
          boxShadow:
            "inset 0 1px 0 rgba(255,255,255,0.85), 0 8px 20px -8px rgba(12, 74, 110, 0.14)",
        }}
      >
        {/* 3D Glass Mascot Avatar Container */}
        <div
          className="relative shrink-0 w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-white dark:border-sky-400/25 flex items-center justify-center overflow-visible"
          style={{
            boxShadow:
              "0 8px 18px -6px rgba(37, 99, 235, 0.25), inset 0 -2px 0 rgba(37, 99, 235, 0.12)",
          }}
        >
          <div
            className="absolute inset-0 rounded-2xl opacity-45 blur-md pointer-events-none"
            style={{ background: "radial-gradient(circle, hsl(215 100% 55% / 0.45), transparent 70%)" }}
          />
          <AnimatePresence mode="wait">
            <motion.img
              key={mood.image}
              src={mood.image}
              alt={mood.alt}
              initial={{ opacity: 0, scale: 0.75, rotate: -8 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.85, rotate: 8 }}
              transition={{ type: "spring", stiffness: 360, damping: 22 }}
              className="relative z-10 w-12 h-12 sm:w-14 sm:h-14 object-contain drop-shadow-md group-hover:scale-110 transition-transform duration-300"
              draggable={false}
            />
          </AnimatePresence>
          <span
            className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-slate-900 shadow-sm z-20"
            style={{ backgroundColor: "#10b981" }}
          />
        </div>

        {/* Speech Bubble Content */}
        <div className="flex-1 min-w-0 text-left">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-sky-400">
              <Sparkles size={11} className="animate-pulse" />
              Coura Mascot
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/85 dark:bg-slate-900/80 border border-slate-200/80 dark:border-sky-400/20 text-slate-600 dark:text-slate-300 shadow-sm">
              {pokeCount > 0 ? `${mood.tag} · ${pokeCount}×` : `${mood.tag} · Tap`}
            </span>
          </div>
          <AnimatePresence mode="wait">
            <motion.p
              key={mood.bubble}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="text-xs sm:text-[13px] font-medium text-foreground/90 leading-snug"
            >
              {mood.bubble}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
