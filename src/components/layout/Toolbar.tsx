import { VolumeX } from "lucide-react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { StudioColorToggle } from "@/components/common/StudioColorToggle";

interface ToolbarProps {
  className?: string;
  isPlaying: boolean;
  toggleAudio: () => void;
  idPrefix?: string;
  hideColorToggle?: boolean;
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
  <svg viewBox="0 0 512 512" className="w-4 h-4 rounded-full border border-black/10 object-cover shrink-0">
    <path fill="#fff" d="M0 0h512v512H0z" />
    <path fill="#e70011" d="M0 0h512v256H0z" />
  </svg>
);

const AudioEqualizer = () => (
  <span className="flex items-end gap-[2px] h-3.5 w-3.5 justify-center" aria-hidden="true">
    <motion.span
      className="w-[2px] rounded-full"
      style={{ backgroundColor: "var(--p-accent)" }}
      animate={{ height: ["35%", "100%", "50%", "90%", "35%"] }}
      transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
    />
    <motion.span
      className="w-[2px] rounded-full bg-current"
      animate={{ height: ["80%", "35%", "100%", "45%", "80%"] }}
      transition={{ duration: 0.75, repeat: Infinity, ease: "easeInOut" }}
    />
    <motion.span
      className="w-[2px] rounded-full"
      style={{ backgroundColor: "var(--p-accent)" }}
      animate={{ height: ["45%", "90%", "35%", "100%", "45%"] }}
      transition={{ duration: 1.05, repeat: Infinity, ease: "easeInOut" }}
    />
  </span>
);

export const Toolbar = ({
  className = "",
  isPlaying,
  toggleAudio,
  hideColorToggle = false,
}: ToolbarProps) => {
  const { i18n } = useTranslation();
  const isIndonesian = i18n.language?.toLowerCase().startsWith("id");

  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${className}`}>
      {/* Single-Click Language Toggle Pill */}
      <button
        type="button"
        onClick={() => i18n.changeLanguage(isIndonesian ? "en" : "id")}
        className="h-9 px-3 rounded-full bg-secondary hover:bg-muted border border-border flex items-center gap-1.5 text-xs font-bold text-foreground transition-colors cursor-pointer shrink-0"
        title={isIndonesian ? "Switch to English" : "Ganti ke Bahasa Indonesia"}
        aria-label="Toggle language"
      >
        {isIndonesian ? <IDFlag /> : <USFlag />}
        <span>{isIndonesian ? "ID" : "EN"}</span>
      </button>

      {/* Audio Toggle Button */}
      <button
        type="button"
        onClick={toggleAudio}
        aria-label={isPlaying ? "Mute background music" : "Play background music"}
        title={isPlaying ? "Music Playing (Click to Mute)" : "Play Ambient Music"}
        className={`h-9 w-9 shrink-0 flex items-center justify-center rounded-full border transition-colors cursor-pointer ${
          isPlaying
            ? "studio-badge-accent"
            : "border-border bg-secondary text-muted-foreground hover:text-foreground hover:bg-muted"
        }`}
      >
        {isPlaying ? <AudioEqualizer /> : <VolumeX size={15} />}
      </button>

      {/* Ergonomic 3-Color Studio Accent Switcher (Replaces Dark Mode Toggle) */}
      {!hideColorToggle && <StudioColorToggle size="md" />}
    </div>
  );
};
