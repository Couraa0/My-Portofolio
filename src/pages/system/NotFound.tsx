import { useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Home, Search } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { logActivity } from "@/lib/logger";
import { ErrorQuickLinks } from "@/components/common/ErrorQuickLinks";
import { SystemStudioHeader } from "@/components/common/SystemStudioHeader";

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
    <div className="relative studio-page-ambient min-h-screen flex flex-col justify-between overflow-x-hidden bg-background text-foreground">
      <Helmet>
        <title>Rakha | 404</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <SystemStudioHeader
        statusLabel="HTTP 404 · Not Found"
        statusTone="accent"
        brandHref="/"
      />

      <main className="relative z-10 flex-1 flex items-center justify-center px-3.5 sm:px-6 pt-[78px] sm:pt-24 pb-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-5 items-stretch"
        >
          {/* LEFT BENTO CARD: 404 Mascot Identity, Requested Path Diagnostic & Actions */}
          <section className="lg:col-span-5 studio-bento-card p-5 sm:p-7 flex flex-col justify-between gap-4 text-left relative overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at 14% 12%, var(--p-accent-tint) 0%, transparent 46%)",
              }}
            />

            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold studio-badge-accent">
                <Search size={11.5} />
                <span>404 · Tidak Ditemukan</span>
              </span>
              <span className="font-heading font-extrabold text-xl sm:text-2xl text-gradient leading-none">
                404
              </span>
            </div>

            <div className="relative z-10 my-auto space-y-3.5">
              <div className="flex items-center gap-3.5">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-[20px] bg-secondary/85 border border-border flex items-center justify-center shrink-0">
                  <img
                    src="/Coura - Hmm.webp"
                    alt="Coura mascot confused"
                    className="w-16 h-16 sm:w-20 sm:h-20 object-contain drop-shadow-sm select-none"
                    draggable={false}
                  />
                </div>
                <div className="min-w-0">
                  <h1 className="font-heading text-lg sm:text-xl font-extrabold text-foreground leading-snug m-0">
                    Halaman yang kamu cari{" "}
                    <span className="text-gradient">tidak ada</span>
                  </h1>
                  <p className="text-[11.5px] sm:text-xs text-muted-foreground leading-relaxed mt-1 m-0">
                    Tautan mungkin sudah dipindahkan atau salah ketik.
                  </p>
                </div>
              </div>

              {/* Requested Route Subcard */}
              <div className="studio-subcard px-3.5 py-2.5 flex items-center justify-between gap-2">
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground shrink-0">
                  Path
                </span>
                <code className="font-mono text-[11px] font-semibold text-foreground truncate">
                  {location.pathname}
                </code>
              </div>

              {/* Symmetrical Capsule CTAs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => navigate("/")}
                  className="studio-btn-obsidian px-4 py-2.5 text-xs cursor-pointer"
                >
                  <Home size={14} />
                  <span>Kembali ke Beranda</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="studio-btn-secondary px-4 py-2.5 text-xs cursor-pointer"
                >
                  <ArrowLeft size={14} />
                  <span>Sebelumnya</span>
                </button>
              </div>
            </div>

            <div className="relative z-10 pt-3 border-t border-border flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
              <button
                type="button"
                onClick={() => navigate("/")}
                className="font-heading text-sm font-extrabold text-foreground cursor-pointer"
              >
                Rakha<span style={{ color: "var(--p-accent)" }}>.</span>
              </button>
              <span>© {new Date().getFullYear()} Muhammad Rakha Syamputra</span>
            </div>
          </section>

          {/* RIGHT BENTO CARD: Symmetrical Route Directory */}
          <section className="lg:col-span-7 studio-bento-card p-5 sm:p-7 flex flex-col">
            <ErrorQuickLinks title="Pilih Halaman Tujuan" embedded />
          </section>
        </motion.div>
      </main>
    </div>
  );
};

export default NotFound;
