import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { AlertTriangle, RefreshCw, Home, ShieldAlert } from "lucide-react";
import { SystemStudioHeader } from "@/components/common/SystemStudioHeader";

interface ServerErrorProps {
  error?: Error;
  resetErrorBoundary?: () => void;
}

const ServerError = ({ error, resetErrorBoundary }: ServerErrorProps) => {
  const handleReload = () => {
    if (resetErrorBoundary) {
      resetErrorBoundary();
    } else {
      window.location.reload();
    }
  };

  return (
    <div className="relative studio-page-ambient min-h-screen flex flex-col justify-between overflow-hidden bg-background text-foreground">
      <Helmet>
        <title>Rakha | Server Error</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <SystemStudioHeader
        statusLabel="HTTP 500 · System Error"
        statusTone="danger"
        brandHref="/"
      />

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

          {/* Top Header Row: Badge + Standalone 500 Code */}
          <div className="relative z-10 flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold studio-badge-accent">
              <AlertTriangle size={11.5} />
              <span>Terjadi Kesalahan</span>
            </div>

            <span className="font-heading font-extrabold text-2xl sm:text-3xl text-gradient leading-none">
              500
            </span>
          </div>

          {/* Coura Showcase Pedestal */}
          <div className="relative z-10 flex flex-col items-center pt-1">
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-[24px] bg-secondary/85 border border-border flex items-center justify-center shadow-2xs">
              <img
                src="/Coura - Yawn.webp"
                alt="Coura mascot distressed"
                className="w-24 sm:w-28 h-auto drop-shadow-sm select-none"
                draggable={false}
              />
            </div>

            <h1 className="font-heading text-xl sm:text-2xl font-extrabold text-foreground mt-3.5 m-0">
              Sesuatu tidak berjalan <span className="text-gradient">semestinya</span>
            </h1>

            <p className="text-xs sm:text-[13.5px] text-muted-foreground leading-relaxed mt-1.5 max-w-md m-0">
              Halaman sedang mengalami gangguan sementara. Silakan muat ulang halaman atau kembali ke beranda.
            </p>
          </div>

          {/* Finexy-Style Recovery Diagnostic Subcard */}
          <div className="relative z-10 studio-subcard p-3.5 text-left space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-extrabold text-foreground">
                <ShieldAlert size={13.5} style={{ color: "var(--p-accent)" }} className="shrink-0" />
                <span>Proteksi Aplikasi Aktif</span>
              </span>
              <span className="font-mono text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-card border border-border text-muted-foreground">
                ERR_500
              </span>
            </div>
            {error?.message ? (
              <p className="font-mono text-[11px] text-muted-foreground truncate m-0">
                {error.message}
              </p>
            ) : (
              <p className="text-[11.5px] text-muted-foreground m-0">
                Sesi dan data kamu tetap aman. Muat ulang untuk memulihkan tampilan komponen.
              </p>
            )}
          </div>

          {/* Symmetrical Capsule Actions */}
          <div className="relative z-10 grid grid-cols-2 gap-2 sm:flex sm:items-center sm:justify-center sm:gap-2.5 pt-0.5">
            <button
              type="button"
              onClick={handleReload}
              className="studio-btn-obsidian px-5 py-2.5 sm:py-3 text-xs sm:text-sm cursor-pointer"
            >
              <RefreshCw size={14} />
              <span>Muat Ulang</span>
            </button>
            <a
              href="/"
              className="studio-btn-secondary px-5 py-2.5 sm:py-3 text-xs sm:text-sm"
            >
              <Home size={14} />
              <span>Beranda</span>
            </a>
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

export default ServerError;
