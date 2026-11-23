import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Moon, Sparkles, X, SunMedium } from "lucide-react";
import { useTheme } from "./theme-provider";

export const NightModeToast = () => {
  const { resolvedTheme, toggleTheme } = useTheme();
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    // Check if dismissed in this session
    const dismissed = sessionStorage.getItem("rakha_night_toast_dismissed");
    if (dismissed) return;

    // Check time: 18:00 to 05:00
    const now = new Date();
    const hours = now.getHours();
    const isNightTime = hours >= 18 || hours < 5;

    // Only prompt if currently in light mode at night
    if (isNightTime && resolvedTheme === "light") {
      const timer = setTimeout(() => {
        setShowToast(true);
      }, 1800);
      return () => clearTimeout(timer);
    }
  }, [resolvedTheme]);

  const handleDismiss = () => {
    sessionStorage.setItem("rakha_night_toast_dismissed", "true");
    setShowToast(false);
  };

  const handleActivate = (e: React.MouseEvent) => {
    handleDismiss();
    toggleTheme(e);
  };

  return (
    <AnimatePresence>
      {showToast && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.95 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="fixed bottom-24 right-4 sm:right-6 z-[60] max-w-sm w-full bg-card/95 backdrop-blur-xl border border-primary/30 p-4 rounded-2xl shadow-2xl shadow-primary/10"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center shrink-0">
              <Moon size={20} className="animate-pulse" />
            </div>
            <div className="flex-1 min-w-0 pr-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                <Sparkles size={12} />
                <span>Midnight Protocol</span>
              </div>
              <p className="text-xs text-foreground/90 font-medium mt-0.5 leading-snug">
                Malam hari terdeteksi (18.00–05.00). Aktifkan <span className="font-semibold text-cyan-400">Midnight System Mode</span> untuk kenyamanan visual?
              </p>
              <div className="flex items-center gap-2 mt-3">
                <button
                  onClick={handleActivate}
                  className="px-3 py-1.5 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold shadow-sm transition-transform active:scale-95"
                >
                  Aktifkan Midnight
                </button>
                <button
                  onClick={handleDismiss}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  Nanti Saja
                </button>
              </div>
            </div>
            <button
              onClick={handleDismiss}
              className="text-muted-foreground hover:text-foreground transition-colors p-1"
              aria-label="Tutup notifikasi"
            >
              <X size={15} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default NightModeToast;
