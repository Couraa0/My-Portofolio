import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { WifiOff, RefreshCw, Radio } from "lucide-react";
import { SystemStudioHeader } from "@/components/common/SystemStudioHeader";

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
    <div className="relative studio-page-ambient min-h-screen flex flex-col justify-between overflow-hidden bg-background text-foreground">
      <Helmet>
        <title>Rakha | Offline</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      {/* Zero-<img> Floating Studio Capsule Header (100% offline-safe) */}
      <SystemStudioHeader statusLabel="Offline Mode" statusTone="warning" />

      <main className="relative z-10 flex-1 flex items-center justify-center px-3.5 sm:px-6 pt-[78px] sm:pt-24 pb-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          className="relative text-center w-full max-w-lg studio-bento-card p-5 sm:p-8 space-y-4 sm:space-y-5 overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 14% 12%, var(--p-accent-tint) 0%, transparent 46%)",
            }}
          />

          {/* Top Status Row */}
          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold studio-badge-accent">
              <WifiOff size={11.5} />
              <span>Tidak Ada Koneksi Internet</span>
            </span>
            <span className="font-mono text-[10.5px] font-bold px-2.5 py-0.5 rounded-full bg-secondary border border-border text-muted-foreground">
              ERR_OFFLINE
            </span>
          </div>

          {/* Inline SVG Coura Offline Mascot (100% offline, zero <img> tags, reactive to Studio Accent) */}
          <div className="relative z-10 flex justify-center pt-1">
            <div className="relative px-6 py-3 rounded-[24px] bg-secondary/80 border border-border select-none">
              <svg
                width="124"
                height="134"
                viewBox="0 0 140 150"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-label="Coura Offline Mascot"
                className="drop-shadow-sm"
              >
                <path d="M52 28L44 13" stroke="#141417" strokeWidth="3.5" strokeLinecap="round" />
                <circle cx="43" cy="11" r="4.5" fill="#E4E4E7" stroke="#141417" strokeWidth="2.5" />
                <path d="M88 28L96 13" stroke="#141417" strokeWidth="3.5" strokeLinecap="round" />
                <circle
                  cx="97"
                  cy="11"
                  r="4.5"
                  style={{ fill: "var(--p-accent)" }}
                  stroke="#141417"
                  strokeWidth="2.5"
                />
                <path
                  d="M107 6L113 3M109 13L116 14"
                  style={{ stroke: "var(--p-accent)" }}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />

                <rect x="19" y="47" width="12" height="24" rx="6" fill="#E4E4E7" stroke="#141417" strokeWidth="3" />
                <rect x="109" y="47" width="12" height="24" rx="6" fill="#E4E4E7" stroke="#141417" strokeWidth="3" />

                <rect x="26" y="25" width="88" height="68" rx="22" fill="#FFFFFF" stroke="#141417" strokeWidth="3.5" />
                <rect x="34" y="33" width="72" height="52" rx="15" fill="#141417" />
                <path d="M41 44C41 40.5 43.5 38 47 38H55" stroke="#FFFFFF" strokeOpacity="0.3" strokeWidth="2.5" strokeLinecap="round" />

                <path
                  d="M48 51L56 59M56 51L48 59"
                  style={{ stroke: "var(--p-accent)" }}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <path
                  d="M84 51L92 59M92 51L84 59"
                  style={{ stroke: "var(--p-accent)" }}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <path d="M59 69C62 66 65 72 68 69C71 66 74 72 77 69C79 67 81 69 81 69" stroke="#FAFAFA" strokeWidth="2.8" strokeLinecap="round" />

                <path d="M35 103L24 120" stroke="#FFFFFF" strokeWidth="11" strokeLinecap="round" />
                <path d="M35 103L24 120" stroke="#141417" strokeWidth="3.2" strokeLinecap="round" />
                <circle cx="22" cy="122" r="6" fill="#E4E4E7" stroke="#141417" strokeWidth="2.8" />

                <path d="M105 103L116 120" stroke="#FFFFFF" strokeWidth="11" strokeLinecap="round" />
                <path d="M105 103L116 120" stroke="#141417" strokeWidth="3.2" strokeLinecap="round" />
                <circle cx="118" cy="122" r="6" fill="#E4E4E7" stroke="#141417" strokeWidth="2.8" />

                <rect x="37" y="95" width="66" height="36" rx="18" fill="#FFFFFF" stroke="#141417" strokeWidth="3.5" />
                <path d="M39 115C39 124 47 131 56 131H84C93 131 101 124 101 115H39Z" fill="#F4F4F5" />
                <path
                  d="M74 104A5 5 0 1 0 74 111"
                  style={{ stroke: "var(--p-accent)" }}
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />

                <rect x="47" y="129" width="16" height="14" rx="7" fill="#E4E4E7" stroke="#141417" strokeWidth="3" />
                <rect x="77" y="129" width="16" height="14" rx="7" fill="#E4E4E7" stroke="#141417" strokeWidth="3" />
              </svg>

              <span className="absolute -bottom-2 -right-2 w-9 h-9 sm:w-10 sm:h-10 rounded-2xl flex items-center justify-center border border-border bg-card shadow-sm">
                <WifiOff size={16} style={{ color: "var(--p-accent)" }} />
              </span>
            </div>
          </div>

          <div className="relative z-10 space-y-1.5">
            <h1 className="font-heading text-xl sm:text-2xl font-extrabold text-foreground m-0">
              Kamu sedang <span className="text-gradient">offline</span>
            </h1>

            <p className="text-xs sm:text-[13.5px] text-muted-foreground leading-relaxed m-0">
              Coura tidak dapat menjangkau server karena jaringan terputus. Halaman akan otomatis dimuat ulang begitu internet tersambung kembali.
            </p>
          </div>

          {/* Finexy-Style Offline Telemetry Sub-Bento Card */}
          <div className="relative z-10 studio-subcard p-3.5 sm:p-4 text-left space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="flex items-center gap-2 font-extrabold text-foreground">
                <Radio size={14} style={{ color: "var(--p-accent)" }} className="animate-pulse shrink-0" />
                <span>Auto-Reconnect Aktif</span>
              </span>
              <span className="font-mono text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-card border border-border text-muted-foreground">
                Status: Offline
              </span>
            </div>
            <p className="text-[11.5px] sm:text-xs text-muted-foreground leading-relaxed m-0">
              Periksa koneksi Wi-Fi, hotspot, atau data seluler perangkatmu, lalu tekan tombol di bawah untuk menyambungkan ulang.
            </p>
          </div>

          <div className="relative z-10 flex items-center justify-center pt-0.5">
            <button
              type="button"
              onClick={handleRetry}
              disabled={isRetrying}
              className="w-full sm:w-auto studio-btn-obsidian px-6 py-2.5 sm:py-3 text-xs sm:text-sm disabled:opacity-70 cursor-pointer"
            >
              <RefreshCw size={15} className={isRetrying ? "animate-spin" : ""} />
              <span>{isRetrying ? "Mencoba..." : "Coba Lagi"}</span>
            </button>
          </div>

          <div className="relative z-10 pt-3.5 border-t border-border flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
            <span className="font-heading text-sm font-extrabold tracking-tight text-foreground">
              Rakha<span style={{ color: "var(--p-accent)" }}>.</span>
            </span>
            <span>© {new Date().getFullYear()} Muhammad Rakha Syamputra</span>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default NoConnection;
