import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Heart, Trophy, Award, Compass, Code2, Mail, MessageCircle, Briefcase } from "lucide-react";
import type { MascotMood } from "@/data/bioLinks";

interface CouraCompanionProps {
  mood: MascotMood;
  isDark: boolean;
  onPoke: () => void;
  pokeCount: number;
}

function getTagIcon(tag: string) {
  const key = tag.toLowerCase();
  if (key.includes("love") || key.includes("instagram") || key.includes("open") || key.includes("collab")) {
    return Heart;
  }
  if (key.includes("achievement")) return Trophy;
  if (key.includes("linkedin")) return Briefcase;
  if (key.includes("github")) return Code2;
  if (key.includes("whatsapp")) return MessageCircle;
  if (key.includes("gmail")) return Mail;
  if (key.includes("portfolio")) return Compass;
  if (key.includes("fact") || key.includes("tip")) return Award;
  return Sparkles;
}

export function CouraCompanion({ mood, isDark, onPoke, pokeCount }: CouraCompanionProps) {
  const TagIcon = getTagIcon(mood.tag);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.25 }}
      className="relative"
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
        title="Tap Coura for a fun fact!"
        className="group relative flex items-center gap-3 sm:gap-3.5 rounded-2xl p-2.5 sm:p-3.5 cursor-pointer select-none transition-all duration-300"
        style={{
          background: isDark
            ? "linear-gradient(135deg, rgba(6, 15, 34, 0.78) 0%, rgba(11, 26, 56, 0.68) 100%)"
            : "linear-gradient(135deg, rgba(248, 250, 252, 0.92) 0%, rgba(241, 245, 249, 0.78) 100%)",
          backdropFilter: "blur(18px) saturate(155%)",
          WebkitBackdropFilter: "blur(18px) saturate(155%)",
          border: isDark
            ? "1px solid rgba(56, 189, 248, 0.24)"
            : "1.5px solid rgba(226, 232, 240, 0.9)",
          boxShadow: isDark
            ? "inset 0 1px 0 rgba(186, 230, 253, 0.12), 0 10px 24px -8px rgba(0, 0, 0, 0.55)"
            : "0 8px 20px -8px rgba(3, 105, 161, 0.12), inset 0 1px 0 rgba(255,255,255,1)",
        }}
      >
        {/* 3D Pop-Out Mascot Avatar Container + "Tap" Pill */}
        <div
          className="relative shrink-0 w-12 h-12 sm:w-[60px] sm:h-[60px] rounded-2xl bg-white/85 dark:bg-[#091938] border border-slate-200/80 dark:border-sky-400/30 flex items-end justify-center overflow-visible"
          style={{
            boxShadow:
              "0 8px 18px -6px rgba(37, 99, 235, 0.22), inset 0 -2px 0 rgba(37, 99, 235, 0.1)",
          }}
        >
          <div
            className="absolute inset-0 rounded-2xl opacity-45 blur-md pointer-events-none"
            style={{ background: "radial-gradient(circle, hsl(215 100% 55% / 0.4), transparent 70%)" }}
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
              className="relative z-10 w-[54px] h-[54px] sm:w-[68px] sm:h-[68px] max-w-none -translate-y-1.5 sm:-translate-y-2 object-contain group-hover:scale-110 transition-transform duration-300"
              style={{
                filter:
                  "drop-shadow(0 10px 14px rgba(15, 23, 42, 0.24)) drop-shadow(0 2px 4px rgba(37, 99, 235, 0.2))",
              }}
              draggable={false}
            />
          </AnimatePresence>

          {/* Overlapping "Tap" Pill Badge — positioned on outer corner so Coura isn't covered */}
          <span
            className="absolute -bottom-2 -right-2.5 z-20 px-2 py-[2px] rounded-full text-[8.5px] sm:text-[9px] font-extrabold leading-none tracking-tight bg-white dark:bg-slate-900 text-blue-600 dark:text-sky-400 border border-blue-100 dark:border-sky-400/35 shadow-sm group-hover:scale-105 transition-transform"
          >
            {pokeCount > 0 ? `Tap · ${pokeCount}×` : "Tap"}
          </span>
        </div>

        {/* Speech Bubble Content — Pill Tag + "Coura" + 2-line max text */}
        <div className="flex-1 min-w-0 text-left pl-0.5">
          <div className="flex items-center gap-2 mb-1 sm:mb-1.5 min-w-0">
            <span className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-0.5 rounded-full text-[9.5px] sm:text-[10px] font-bold bg-white dark:bg-slate-900/90 border border-blue-200/80 dark:border-sky-400/30 text-blue-600 dark:text-sky-300 shadow-sm whitespace-nowrap shrink-0">
              <TagIcon size={10} className="shrink-0 fill-current opacity-85" />
              <span>{mood.tag}</span>
            </span>

            <span className="text-[10.5px] sm:text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
              Coura
            </span>
          </div>

          <div className="h-[31px] sm:h-[36px] flex items-center overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.p
                key={mood.bubble}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                className="text-[11px] sm:text-xs font-medium text-slate-800 dark:text-slate-100 leading-[15.5px] sm:leading-[18px] line-clamp-2 w-full"
              >
                {mood.bubble}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
