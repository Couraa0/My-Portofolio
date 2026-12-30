import { useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { Home, Search } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { logActivity } from "@/lib/logger";
import { ErrorQuickLinks } from "@/components/common/ErrorQuickLinks";

const NotFound = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    logActivity({
      category: "VISITOR",
      level: "WARNING",
      action: `Membuka Halaman Tidak Ditemukan (404): ${location.pathname}`,
      details: "Pengunjung mencoba mengakses URL yang tidak terdaftar pada situs",
      page_url: location.pathname,
    });
  }, [location.pathname]);

  return (
    <div className="relative studio-page-ambient min-h-screen flex items-center justify-center overflow-hidden bg-background px-4 py-10">
      <Helmet>
        <title>Rakha | 404</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-2xl studio-bento-card p-6 sm:p-9 text-center space-y-5"
      >
        <div className="flex flex-col items-center">
          <motion.img
            src="/Coura - Hmm.webp"
            alt="Coura mascot confused"
            className="w-28 sm:w-32 h-auto drop-shadow-md select-none mb-2"
            animate={{ y: [0, -6, 0], rotate: [0, -2, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            draggable={false}
          />

          <span className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold studio-badge-accent mb-3">
            <Search size={12} />
            <span>404 · Halaman Tidak Ditemukan</span>
          </span>

          <h1 className="font-heading text-xl sm:text-2xl font-extrabold text-foreground leading-snug m-0">
            Oops! Halaman yang kamu cari <span className="text-gradient">tidak ada</span>
          </h1>

          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mt-2 max-w-md m-0">
            Tautan yang kamu tuju sudah dipindahkan atau belum tersedia. Silakan pilih halaman tujuan yang sesuai di bawah ini.
          </p>
        </div>

        <ErrorQuickLinks title="Pilih Halaman Tujuan" />

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="studio-btn-obsidian px-6 py-3 text-xs sm:text-sm cursor-pointer"
          >
            <Home size={16} />
            <span>Kembali ke Beranda</span>
          </button>
        </div>

        <div className="pt-4 border-t border-border text-xs text-muted-foreground">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="font-heading text-base font-extrabold text-foreground cursor-pointer"
          >
            Rakha<span style={{ color: "var(--p-accent)" }}>.</span>
          </button>
          <p className="text-[11px] text-muted-foreground mt-0.5 m-0">
            © {new Date().getFullYear()} Muhammad Rakha Syamputra
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default NotFound;
