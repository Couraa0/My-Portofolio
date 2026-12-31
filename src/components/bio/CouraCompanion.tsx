import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Heart,
  Trophy,
  Award,
  Compass,
  Code2,
  Mail,
  MessageCircle,
  Briefcase,
} from "lucide-react";
import type { MascotMood } from "@/data/bioLinks";

interface CouraCompanionProps {
  mood: MascotMood;
  isDark: boolean;
  onPoke: () => void;
  pokeCount: number;
}

function getTagIcon(tag: string) {
  const key = tag.toLowerCase();
  if (
    key.includes("love") ||
    key.includes("instagram") ||
    key.includes("open") ||
    key.includes("collab")
  ) {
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

export function CouraCompanion({ mood, onPoke, pokeCount }: CouraCompanionProps) {
  const TagIcon = getTagIcon(mood.tag);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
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
        className="group studio-subcard flex items-center gap-2.5 sm:gap-3.5 p-2 sm:p-3.5 cursor-pointer select-none"
      >
        <div className="relative shrink-0 w-10 h-10 sm:w-[58px] sm:h-[58px] rounded-xl sm:rounded-2xl bg-card border border-border flex items-end justify-center overflow-visible shadow-2xs">
          <AnimatePresence mode="wait">
            <motion.img
              key={mood.image}
              src={mood.image}
              alt={mood.alt}
              initial={{ opacity: 0, scale: 0.78, rotate: -6 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.86, rotate: 6 }}
              transition={{ type: "spring", stiffness: 360, damping: 22 }}
              className="relative z-10 w-[44px] h-[44px] sm:w-[64px] sm:h-[64px] max-w-none -translate-y-1 sm:-translate-y-1.5 object-contain group-hover:scale-110 transition-transform duration-300"
              draggable={false}
            />
          </AnimatePresence>

          <span className="absolute -bottom-1.5 -right-1.5 sm:-bottom-2 sm:-right-2 z-20 px-1.5 sm:px-2 py-[1.5px] sm:py-[2px] rounded-full text-[8px] sm:text-[8.5px] font-extrabold leading-none bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)] shadow-2xs">
            {pokeCount > 0 ? `${pokeCount}×` : "Tap"}
          </span>
        </div>

        <div className="flex-1 min-w-0 text-left pl-0.5">
          <div className="flex items-center gap-1.5 sm:gap-2 mb-0.5 sm:mb-1 min-w-0">
            <span className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold studio-badge-accent whitespace-nowrap shrink-0">
              <TagIcon size={9.5} className="shrink-0" />
              <span>{mood.tag}</span>
            </span>
            <span className="text-[10px] sm:text-[10.5px] font-bold text-muted-foreground truncate">
              Coura
            </span>
          </div>

          <div className="h-[28px] sm:h-[36px] flex items-center overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.p
                key={mood.bubble}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                className="text-[10.5px] sm:text-xs font-medium text-foreground leading-[14px] sm:leading-[18px] line-clamp-2 w-full m-0"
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
