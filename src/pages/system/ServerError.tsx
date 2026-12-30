import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";

interface ServerErrorProps {
  error?: Error;
  resetErrorBoundary?: () => void;
}

const ServerError = ({ resetErrorBoundary }: ServerErrorProps) => {
  const handleReload = () => {
    if (resetErrorBoundary) {
      resetErrorBoundary();
    } else {
      window.location.reload();
    }
  };

  return (
    <div className="relative studio-page-ambient min-h-screen flex items-center justify-center overflow-hidden bg-background px-4 py-10">
      <Helmet>
        <title>Rakha | Server Error</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 text-center w-full max-w-lg studio-bento-card p-6 sm:p-9 space-y-5"
      >
        <div className="flex flex-col items-center">
          <motion.img
            src="/Coura - Yawn.webp"
            alt="Coura mascot distressed"
            className="w-24 sm:w-28 h-auto drop-shadow-md select-none mb-2"
            animate={{ y: [0, -6, 0], rotate: [0, 2, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            draggable={false}
          />

          <span className="font-heading font-extrabold text-4xl sm:text-5xl text-gradient leading-none">
            500
          </span>

          <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-extrabold studio-badge-accent mt-3">
            <AlertTriangle size={12} />
            <span>Terjadi Kesalahan</span>
          </div>

          <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-foreground mt-3 m-0">
            Sesuatu tidak berjalan <span className="text-gradient">semestinya</span>
          </h2>

          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mt-2 max-w-md m-0">
            Halaman sedang mengalami gangguan sementara. Silakan muat ulang halaman atau kembali ke beranda.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleReload}
            className="studio-btn-obsidian px-6 py-3 text-xs sm:text-sm cursor-pointer"
          >
            <RefreshCw size={15} />
            <span>Muat Ulang</span>
          </button>
          <a
            href="/"
            className="studio-btn-secondary px-6 py-3 text-xs sm:text-sm"
          >
            <Home size={15} />
            <span>Beranda</span>
          </a>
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

export default ServerError;
