import { Sun, Moon, VolumeX } from "lucide-react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/components/layout/theme-provider";

interface ToolbarProps {
  className?: string;
  isPlaying: boolean;
  toggleAudio: () => void;
  idPrefix?: string;
}

const USFlag = () => (
  <svg viewBox="0 0 512 512" className="w-4 h-4 rounded-full object-cover shrink-0">
    <path fill="#bd3d44" d="M0 0h512v512H0z" />
    <path stroke="#fff" strokeWidth="40" d="M0 59h512M0 138h512M0 217h512M0 296h512M0 375h512M0 454h512" />
    <path fill="#192f5d" d="M0 0h256v256H0z" />
    <circle cx="64" cy="64" r="20" fill="#fff" />
    <circle cx="128" cy="64" r="20" fill="#fff" />
    <circle cx="192" cy="64" r="20" fill="#fff" />
    <circle cx="96" cy="128" r="20" fill="#fff" />
    <circle cx="160" cy="128" r="20" fill="#fff" />
    <circle cx="64" cy="192" r="20" fill="#fff" />
    <circle cx="128" cy="192" r="20" fill="#fff" />
    <circle cx="192" cy="192" r="20" fill="#fff" />
  </svg>
);

const IDFlag = () => (
  <svg viewBox="0 0 512 512" className="w-4 h-4 rounded-full border border-border/30 object-cover shrink-0">
    <path fill="#fff" d="M0 0h512v512H0z" />
    <path fill="#e70011" d="M0 0h512v256H0z" />
  </svg>
);

const AudioEqualizer = () => (
  <span className="flex items-end gap-[2px] h-3.5 w-3.5 justify-center" aria-hidden="true">
    <motion.span
      className="w-[2.5px] rounded-full bg-primary"
      animate={{ height: ["35%", "100%", "50%", "90%", "35%"] }}
      transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
    />
    <motion.span
      className="w-[2.5px] rounded-full bg-cyan"
      animate={{ height: ["80%", "35%", "100%", "45%", "80%"] }}
      transition={{ duration: 0.75, repeat: Infinity, ease: "easeInOut" }}
    />
    <motion.span
      className="w-[2.5px] rounded-full bg-primary"
      animate={{ height: ["45%", "90%", "35%", "100%", "45%"] }}
      transition={{ duration: 1.05, repeat: Infinity, ease: "easeInOut" }}
    />
  </span>
);

export const Toolbar = ({
  className = "",
  isPlaying,
  toggleAudio,
  idPrefix = "toolbar",
}: ToolbarProps) => {
  const { i18n } = useTranslation();
  const { theme, setTheme } = useTheme();

  const isIndonesian = i18n.language?.toLowerCase().startsWith("id");
  const isEnglish = !isIndonesian;
  const isDark =
    theme === "dark" ||
    (theme === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);

  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${className}`}>
      {/* Language Switcher Pill */}
      <div
        className="relative isolate flex items-center p-0.5 rounded-full border border-border/70 dark:border-white/10 bg-muted/60 dark:bg-white/[0.04] h-9 shrink-0"
        role="group"
        aria-label="Language switcher"
      >
        <button
          type="button"
          onClick={() => i18n.changeLanguage("en")}
          className={`relative h-full px-2.5 flex items-center justify-center rounded-full text-[11px] font-bold transition-colors duration-200 cursor-pointer ${
            isEnglish
              ? "text-foreground"
              : "text-muted-foreground/70 hover:text-foreground"
          }`}
          title="English"
          aria-label="Switch to English"
        >
          {isEnglish && (
            <motion.span
              layoutId={`${idPrefix}-lang-pill`}
              transition={{ type: "spring", stiffness: 450, damping: 32 }}
              className="absolute inset-0 rounded-full bg-background dark:bg-slate-800 shadow-sm border border-border/60 dark:border-white/10 z-0"
            />
          )}
          <span className="relative z-10 flex items-center gap-1">
            <USFlag />
            <span className="tracking-tight">EN</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => i18n.changeLanguage("id")}
          className={`relative h-full px-2.5 flex items-center justify-center rounded-full text-[11px] font-bold transition-colors duration-200 cursor-pointer ${
            isIndonesian
              ? "text-foreground"
              : "text-muted-foreground/70 hover:text-foreground"
          }`}
          title="Bahasa Indonesia"
          aria-label="Ganti ke Bahasa Indonesia"
        >
          {isIndonesian && (
            <motion.span
              layoutId={`${idPrefix}-lang-pill`}
              transition={{ type: "spring", stiffness: 450, damping: 32 }}
              className="absolute inset-0 rounded-full bg-background dark:bg-slate-800 shadow-sm border border-border/60 dark:border-white/10 z-0"
            />
          )}
          <span className="relative z-10 flex items-center gap-1">
            <IDFlag />
            <span className="tracking-tight">ID</span>
          </span>
        </button>
      </div>

      {/* Audio Control with Live Equalizer */}
      <motion.button
        type="button"
        whileTap={{ scale: 0.92 }}
        onClick={toggleAudio}
        aria-label={isPlaying ? "Mute background music" : "Play background music"}
        title={isPlaying ? "Music Playing (Click to Mute)" : "Play Ambient Music"}
        className={`h-9 w-9 shrink-0 flex items-center justify-center rounded-full border transition-all duration-300 cursor-pointer ${
          isPlaying
            ? "border-primary/40 bg-primary/10 text-primary shadow-[0_0_16px_hsl(var(--primary)/0.2)]"
            : "border-border/70 dark:border-white/10 bg-muted/60 dark:bg-white/[0.04] text-muted-foreground hover:text-foreground hover:bg-muted"
        }`}
      >
        {isPlaying ? <AudioEqualizer /> : <VolumeX size={15} />}
      </motion.button>

      {/* Theme Toggle Pill */}
      <div
        className="relative isolate flex items-center p-0.5 rounded-full border border-border/70 dark:border-white/10 bg-muted/60 dark:bg-white/[0.04] h-9 shrink-0"
        role="group"
        aria-label="Theme switcher"
      >
        <button
          type="button"
          onClick={() => setTheme("light")}
          className={`relative h-full px-2.5 flex items-center justify-center rounded-full transition-colors duration-200 cursor-pointer ${
            !isDark
              ? "text-amber-500"
              : "text-muted-foreground/70 hover:text-foreground"
          }`}
          title="Light Mode"
          aria-label="Light Mode"
        >
          {!isDark && (
            <motion.span
              layoutId={`${idPrefix}-theme-pill`}
              transition={{ type: "spring", stiffness: 450, damping: 32 }}
              className="absolute inset-0 rounded-full bg-background shadow-sm border border-border/60 z-0"
            />
          )}
          <span className="relative z-10 flex items-center justify-center">
            <Sun size={14} strokeWidth={2.2} />
          </span>
        </button>

        <button
          type="button"
          onClick={() => setTheme("dark")}
          className={`relative h-full px-2.5 flex items-center justify-center rounded-full transition-colors duration-200 cursor-pointer ${
            isDark
              ? "text-sky-400"
              : "text-muted-foreground/70 hover:text-foreground"
          }`}
          title="Dark Mode"
          aria-label="Dark Mode"
        >
          {isDark && (
            <motion.span
              layoutId={`${idPrefix}-theme-pill`}
              transition={{ type: "spring", stiffness: 450, damping: 32 }}
              className="absolute inset-0 rounded-full bg-slate-800 shadow-sm border border-white/10 z-0"
            />
          )}
          <span className="relative z-10 flex items-center justify-center">
            <Moon size={14} strokeWidth={2.2} />
          </span>
        </button>
      </div>
    </div>
  );
};
