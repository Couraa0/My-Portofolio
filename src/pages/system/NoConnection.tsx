import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { WifiOff, RefreshCw, Radio } from "lucide-react";

const NoConnection = () => {
  const [isRetrying, setIsRetrying] = useState(false);

  const handleRetry = () => {
    setIsRetrying(true);
    setTimeout(() => {
      if (navigator.onLine) {
        window.location.reload();
      } else {
        setIsRetrying(false);
      }
    }, 2000);
  };

  useEffect(() => {
    const handleOnline = () => window.location.reload();
    window.addEventListener("online", handleOnline);
    return () => window.removeEventListener("online", handleOnline);
  }, []);

  return (
    <div className="relative studio-page-ambient min-h-screen flex items-center justify-center overflow-hidden bg-background px-4 py-8">
      <Helmet>
        <title>Rakha | Offline</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 text-center w-full max-w-lg studio-bento-card p-6 sm:p-8 space-y-5"
      >
        {/* Inline SVG Coura Offline Mascot (100% offline, zero <img> tags) */}
        <div className="relative flex justify-center">
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
            className="relative select-none"
          >
            <svg
              width="132"
              height="142"
              viewBox="0 0 140 150"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-label="Coura Offline Mascot"
              className="drop-shadow-md"
            >
              <path d="M52 28L44 13" stroke="#18181B" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="43" cy="11" r="4.5" fill="#E4E4E7" stroke="#18181B" strokeWidth="2.5" />
              <path d="M88 28L96 13" stroke="#18181B" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="97" cy="11" r="4.5" fill="#FF5724" stroke="#18181B" strokeWidth="2.5" />
              <path d="M107 6L113 3M109 13L116 14" stroke="#FF5724" strokeWidth="2.2" strokeLinecap="round" />

              <rect x="19" y="47" width="12" height="24" rx="6" fill="#E4E4E7" stroke="#18181B" strokeWidth="3" />
              <rect x="109" y="47" width="12" height="24" rx="6" fill="#E4E4E7" stroke="#18181B" strokeWidth="3" />

              <rect x="26" y="25" width="88" height="68" rx="22" fill="#FFFFFF" stroke="#18181B" strokeWidth="3.5" />
              <rect x="34" y="33" width="72" height="52" rx="15" fill="#18181B" />
              <path d="M41 44C41 40.5 43.5 38 47 38H55" stroke="#FFFFFF" strokeOpacity="0.3" strokeWidth="2.5" strokeLinecap="round" />

              <path d="M48 51L56 59M56 51L48 59" stroke="#FF774C" strokeWidth="3.2" strokeLinecap="round" />
              <path d="M84 51L92 59M92 51L84 59" stroke="#FF774C" strokeWidth="3.2" strokeLinecap="round" />
              <path d="M59 69C62 66 65 72 68 69C71 66 74 72 77 69C79 67 81 69 81 69" stroke="#FAFAFA" strokeWidth="2.8" strokeLinecap="round" />

              <path d="M35 103L24 120" stroke="#FFFFFF" strokeWidth="11" strokeLinecap="round" />
              <path d="M35 103L24 120" stroke="#18181B" strokeWidth="3.2" strokeLinecap="round" />
              <circle cx="22" cy="122" r="6" fill="#E4E4E7" stroke="#18181B" strokeWidth="2.8" />

              <path d="M105 103L116 120" stroke="#FFFFFF" strokeWidth="11" strokeLinecap="round" />
              <path d="M105 103L116 120" stroke="#18181B" strokeWidth="3.2" strokeLinecap="round" />
              <circle cx="118" cy="122" r="6" fill="#E4E4E7" stroke="#18181B" strokeWidth="2.8" />

              <rect x="37" y="95" width="66" height="36" rx="18" fill="#FFFFFF" stroke="#18181B" strokeWidth="3.5" />
              <path d="M39 115C39 124 47 131 56 131H84C93 131 101 124 101 115H39Z" fill="#F4F4F5" />
              <path d="M74 104A5 5 0 1 0 74 111" stroke="#FF5724" strokeWidth="2.6" strokeLinecap="round" />

              <rect x="47" y="129" width="16" height="14" rx="7" fill="#E4E4E7" stroke="#18181B" strokeWidth="3" />
              <rect x="77" y="129" width="16" height="14" rx="7" fill="#E4E4E7" stroke="#18181B" strokeWidth="3" />
            </svg>

            <span className="absolute -bottom-1 -right-2 w-10 h-10 rounded-2xl flex items-center justify-center border border-border bg-card shadow-md">
              <WifiOff size={18} style={{ color: "var(--p-accent)" }} />
            </span>
          </motion.div>
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-extrabold studio-badge-accent">
            <WifiOff size={12} />
            <span>Tidak Ada Koneksi Internet</span>
          </div>

          <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-foreground m-0">
            Kamu sedang <span className="text-gradient">offline</span>
          </h2>

          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed m-0">
            Coura tidak bisa terhubung ke server karena internet terputus. Halaman akan otomatis dimuat ulang saat jaringan tersambung kembali.
          </p>
        </div>

        {/* Compact offline status sub-bento card */}
        <div className="studio-subcard px-4 py-3.5 text-left">
          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="flex items-center gap-2 font-bold text-foreground">
              <Radio size={14} style={{ color: "var(--p-accent)" }} className="animate-pulse" />
              <span>Auto-Reconnect Aktif</span>
            </span>
            <span className="font-mono text-[11px] font-bold text-muted-foreground">
              Status: Offline
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-1.5 m-0">
            Pastikan Wi-Fi, hotspot, atau data seluler kamu aktif, lalu tekan tombol di bawah untuk memeriksa ulang.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleRetry}
            disabled={isRetrying}
            className="studio-btn-obsidian px-6 py-3 text-xs sm:text-sm disabled:opacity-70 cursor-pointer"
          >
            <RefreshCw size={16} className={isRetrying ? "animate-spin" : ""} />
            <span>{isRetrying ? "Mencoba..." : "Coba Lagi"}</span>
          </button>
        </div>

        <div className="pt-4 border-t border-border">
          <span className="font-heading text-base font-extrabold tracking-tight text-foreground">
            Rakha<span style={{ color: "var(--p-accent)" }}>.</span>
          </span>
          <p className="text-[11px] text-muted-foreground mt-0.5 m-0">
            © {new Date().getFullYear()} Muhammad Rakha Syamputra
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default NoConnection;
