import { motion } from "framer-motion";
import { Sun, Moon, Sparkles } from "lucide-react";
import { useTheme } from "./theme-provider";

interface EclipseThemeToggleProps {
  className?: string;
  showLabel?: boolean;
}

export const EclipseThemeToggle = ({
  className = "",
  showLabel = false,
}: EclipseThemeToggleProps) => {
  const { resolvedTheme, isDark, themeLabel, toggleTheme } = useTheme();

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {/* Mode Status Indicator Badge */}
      {showLabel && (
        <span
          className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase border transition-all duration-300 ${
            isDark
              ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/30 shadow-[0_0_12px_rgba(34,211,238,0.2)]"
              : "bg-blue-600/10 text-blue-600 border-blue-600/25 shadow-sm"
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full animate-ping ${
              isDark ? "bg-cyan-400" : "bg-blue-600"
            }`}
          />
          {themeLabel}
        </span>
      )}

      {/* Circular Eclipse Wipe Button */}
      <button
        onClick={(e) => toggleTheme(e)}
        aria-label={`Toggle mode: Current is ${themeLabel}`}
        title={`Beralih ke ${isDark ? "Daylight Studio" : "Midnight System"}`}
        className={`relative group p-2 sm:p-2.5 rounded-full border transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-primary ${
          isDark
            ? "bg-card/80 border-cyan-500/30 text-cyan-400 hover:border-cyan-400 hover:shadow-[0_0_15px_rgba(34,211,238,0.35)]"
            : "bg-white/90 border-slate-200 text-amber-500 hover:border-amber-400 hover:shadow-md"
        }`}
      >
        <motion.div
          key={resolvedTheme}
          initial={{ rotate: -90, scale: 0.7, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          exit={{ rotate: 90, scale: 0.7, opacity: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="relative flex items-center justify-center"
        >
          {isDark ? (
            <div className="relative">
              <Moon size={17} className="text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
              <span className="absolute -top-1 -right-1 w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            </div>
          ) : (
            <div className="relative">
              <Sun size={17} className="text-amber-500 drop-shadow-[0_0_6px_rgba(245,158,11,0.5)]" />
              <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
            </div>
          )}
        </motion.div>
      </button>
    </div>
  );
};

export default EclipseThemeToggle;
