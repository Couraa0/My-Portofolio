import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { Sun, Moon, QrCode, Sparkles, MapPin, CheckCircle2, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { useTheme } from "@/components/theme-provider";
import CursorSpotlight from "@/components/CursorSpotlight";
import {
  BIO_LINKS,
  BIO_PROFILE,
  DEFAULT_MASCOT_MOOD,
  MASCOT_QUOTES,
  type BioLinkItem,
} from "@/data/bioLinks";
import { CouraCompanion } from "@/components/bio/CouraCompanion";
import { FeaturedPortfolioCard, BioLinkCard } from "@/components/bio/BioLinkCard";
import { BioQrModal } from "@/components/bio/BioQrModal";
import { BioMusicPill } from "@/components/bio/BioMusicPill";

function TypingRole({ roles }: { roles: string[] }) {
  const [roleIndex, setRoleIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentRole = roles[roleIndex];
    let timeout: ReturnType<typeof setTimeout>;

    if (!isDeleting && charIndex < currentRole.length) {
      timeout = setTimeout(() => setCharIndex(charIndex + 1), 65);
    } else if (!isDeleting && charIndex === currentRole.length) {
      timeout = setTimeout(() => setIsDeleting(true), 2000);
    } else if (isDeleting && charIndex > 0) {
      timeout = setTimeout(() => setCharIndex(charIndex - 1), 35);
    } else if (isDeleting && charIndex === 0) {
      setIsDeleting(false);
      setRoleIndex((roleIndex + 1) % roles.length);
    }

    return () => clearTimeout(timeout);
  }, [charIndex, isDeleting, roleIndex, roles]);

  return (
    <span className="inline-flex items-center">
      <span>{roles[roleIndex].substring(0, charIndex)}</span>
      <span
        className="inline-block w-[2px] h-[13px] bg-current ml-0.5"
        style={{ animation: "blink 1s step-end infinite" }}
      />
    </span>
  );
}

interface BioPageProps {
  isSubdomain?: boolean;
}

export default function BioPage({ isSubdomain = false }: BioPageProps) {
  const { theme, setTheme } = useTheme();
  const [hoveredLink, setHoveredLink] = useState<BioLinkItem | null>(null);
  const [quoteIdx, setQuoteIdx] = useState<number>(-1);
  const [pokeCount, setPokeCount] = useState(0);
  const [qrOpen, setQrOpen] = useState(false);

  const isDark =
    theme === "dark" ||
    (theme === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);

  const toggleTheme = () => {
    setTheme(isDark ? "light" : "dark");
  };

  const handlePokeCoura = () => {
    const nextCount = pokeCount + 1;
    setPokeCount(nextCount);
    setQuoteIdx((prev) => (prev + 1) % MASCOT_QUOTES.length);
    if (nextCount === 5) {
      toast.success("🎉 Coura Secret Unlocked!", {
        description: "Makasih sudah mampir ke link hub Rakha!",
      });
    }
  };

  const activeMood = hoveredLink
    ? hoveredLink.mascot
    : quoteIdx >= 0
      ? MASCOT_QUOTES[quoteIdx]
      : DEFAULT_MASCOT_MOOD;

  const bentoItems: BioLinkItem[] = [
    BIO_LINKS.linkedin,
    BIO_LINKS.github,
    BIO_LINKS.instagram,
    BIO_LINKS.whatsapp,
  ];

  return (
    <>
      <Helmet>
        <title>Muhammad Rakha Syamputra — Official Links Hub | bio.mrakha.my.id</title>
        <meta
          name="description"
          content="Hub tautan resmi Muhammad Rakha Syamputra (IT Project Manager, Product Manager & Software Developer). Terhubung melalui Portfolio, LinkedIn, GitHub, Instagram, Gmail, dan WhatsApp."
        />
        <link rel="canonical" href="https://bio.mrakha.my.id/" />
        <meta property="og:title" content="Muhammad Rakha Syamputra — Official Links Hub" />
        <meta
          property="og:description"
          content="IT Project Manager · Product Manager · Software Developer. Terhubung langsung dengan Rakha."
        />
        <meta property="og:url" content="https://bio.mrakha.my.id/" />
      </Helmet>

      <div
        className="min-h-screen relative text-foreground flex flex-col justify-between overflow-x-hidden noise-overlay transition-colors duration-300"
        style={{
          backgroundColor: isDark ? "#08142b" : "#dbeafe",
        }}
      >
        <CursorSpotlight />

        {/* Crisp Graph Paper Grid matching solid light-blue background */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
          <div
            className="absolute inset-0"
            style={{
              backgroundSize: "38px 38px",
              backgroundImage: isDark
                ? "linear-gradient(to right, rgba(56, 189, 248, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(56, 189, 248, 0.08) 1px, transparent 1px)"
                : "linear-gradient(to right, rgba(37, 99, 235, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(37, 99, 235, 0.08) 1px, transparent 1px)",
              maskImage: "radial-gradient(ellipse at 50% 40%, black 45%, transparent 95%)",
              WebkitMaskImage: "radial-gradient(ellipse at 50% 40%, black 45%, transparent 95%)",
            }}
          />
        </div>

        {/* Fixed Floating Utility Bar */}
        <motion.header
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed top-0 left-0 right-0 z-40 px-4 pt-3 sm:pt-4 pointer-events-none"
        >
          <div className="max-w-[528px] mx-auto pointer-events-auto flex items-center justify-between gap-2 px-3 py-2 rounded-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-blue-300/70 dark:border-sky-500/25 shadow-md shadow-blue-900/5 dark:shadow-black/40">
            <div className="flex items-center gap-2 pl-1.5">
              {!isSubdomain ? (
                <Link
                  to="/"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
                  title="Kembali ke Portfolio"
                >
                  <ArrowLeft size={14} />
                  <span className="font-heading font-extrabold text-base text-gradient">
                    {BIO_PROFILE.shortName}
                  </span>
                </Link>
              ) : (
                <a
                  href={BIO_PROFILE.portfolioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-heading font-extrabold text-base text-gradient"
                >
                  {BIO_PROFILE.shortName}
                </a>
              )}
              <span className="hidden sm:inline-flex text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-sky-400 border border-blue-500/20">
                {BIO_PROFILE.domain}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <BioMusicPill />

              <button
                onClick={() => setQrOpen(true)}
                aria-label="Tampilkan QR Code"
                title="QR Code & Bagikan"
                className="w-8 h-8 rounded-full border border-border bg-background/70 hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
              >
                <QrCode size={15} />
              </button>

              <button
                onClick={toggleTheme}
                aria-label="Ganti tema Light atau Dark"
                title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
                className="w-8 h-8 rounded-full border border-border bg-background/70 hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
              >
                {isDark ? <Sun size={15} style={{ color: "#fbbf24" }} /> : <Moon size={15} />}
              </button>
            </div>
          </div>
        </motion.header>

        {/* Main Centered Hub */}
        <main className="relative z-10 w-full max-w-[560px] mx-auto px-4 pt-20 pb-10 sm:pt-24 sm:pb-12">

          {/* Profile Hero Card */}
          <motion.section
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="relative rounded-3xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-2xl border border-white/90 dark:border-sky-400/20 p-5 sm:p-6 shadow-[0_20px_50px_-15px_rgba(30,64,175,0.18)] dark:shadow-[0_20px_50px_-15px_rgba(0,0,0,0.6)] overflow-hidden"
          >
            {/* Signature Rainbow Accent Bar matching Portfolio Hero */}
            <div
              className="absolute top-0 left-10 right-10 h-1 rounded-b-full"
              style={{
                background:
                  "linear-gradient(90deg, hsl(250 84% 60%), hsl(196 100% 47%), hsl(344 85% 60%), hsl(37 100% 50%))",
              }}
            />

            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-5 pt-1">
              {/* Avatar Portrait with Gradient Halo */}
              <div className="relative shrink-0">
                <div
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl p-[2.5px] shadow-lg shadow-blue-500/25"
                  style={{
                    background:
                      "linear-gradient(135deg, #2563eb 0%, #06b6d4 50%, #7c3aed 100%)",
                  }}
                >
                  <div className="w-full h-full rounded-[calc(1.5rem-2.5px)] bg-gradient-to-b from-sky-50 via-blue-50 to-blue-100/90 dark:from-slate-900 dark:to-slate-950 overflow-hidden flex items-end justify-center relative">
                    <img
                      src="/Rakha-Formal-NoBg.png"
                      alt={BIO_PROFILE.name}
                      className="w-full h-full object-contain object-bottom scale-105 select-none"
                      draggable={false}
                    />
                  </div>
                </div>

                {/* Floating Coura Mini Sticker Badge */}
                <motion.img
                  src="/Coura - Peace.png"
                  alt="Coura sticker"
                  animate={{ y: [0, -4, 0], rotate: [0, 5, 0] }}
                  transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
                  className="w-9 h-9 object-contain absolute -bottom-2 -right-2 drop-shadow-md pointer-events-none select-none"
                  draggable={false}
                />
              </div>

              {/* Profile Identity */}
              <div className="flex-1 text-center sm:text-left min-w-0">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-2">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold border"
                    style={{
                      backgroundColor: "rgba(16, 185, 129, 0.12)",
                      borderColor: "rgba(16, 185, 129, 0.3)",
                      color: isDark ? "#34d399" : "#059669",
                    }}
                  >
                    <span
                      className="relative inline-flex items-center justify-center shrink-0"
                      style={{ width: 10, height: 10 }}
                    >
                      <span
                        className="absolute inset-0 rounded-full animate-ping"
                        style={{ backgroundColor: "rgba(16, 185, 129, 0.55)" }}
                      />
                      <svg
                        width="8"
                        height="8"
                        viewBox="0 0 8 8"
                        className="relative block"
                        aria-hidden="true"
                      >
                        <circle cx="4" cy="4" r="4" fill="#10b981" />
                      </svg>
                    </span>
                    <span>Available for Work</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                    <MapPin size={11} className="text-blue-500" />
                    {BIO_PROFILE.location}
                  </span>
                </div>

                <h1 className="font-heading font-extrabold text-xl sm:text-2xl tracking-tight text-foreground flex items-center justify-center sm:justify-start gap-1.5">
                  <span>{BIO_PROFILE.name}</span>
                  <CheckCircle2
                    size={17}
                    className="text-blue-500 shrink-0 fill-blue-500/15"
                    aria-label="Verified"
                  />
                </h1>

                {/* Animated Typing Role Pill */}
                <div className="mt-2 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold border border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-sky-400">
                  <Sparkles size={11} />
                  <span className="min-w-[140px] text-left">
                    <TypingRole roles={BIO_PROFILE.roles} />
                  </span>
                </div>

                <p className="text-xs sm:text-[13px] text-muted-foreground mt-2.5 leading-relaxed">
                  {BIO_PROFILE.tagline}
                </p>
              </div>
            </div>

            {/* Mini Stat Pills Row with Subtle Color Accents */}
            <div className="grid grid-cols-3 gap-2.5 mt-5 pt-4 border-t border-slate-200/80 dark:border-sky-400/15">
              {BIO_PROFILE.stats.map((stat, idx) => {
                const accents = [
                  { bg: "rgba(99, 102, 241, 0.07)", border: "rgba(99, 102, 241, 0.22)", dot: "#6366f1" },
                  { bg: "rgba(14, 165, 233, 0.08)", border: "rgba(14, 165, 233, 0.24)", dot: "#0ea5e9" },
                  { bg: "rgba(16, 185, 129, 0.08)", border: "rgba(16, 185, 129, 0.24)", dot: "#10b981" },
                ][idx % 3];
                return (
                  <div
                    key={stat.label}
                    className="rounded-2xl py-2.5 px-2 text-center transition-transform duration-200 hover:-translate-y-0.5"
                    style={{
                      backgroundColor: isDark ? "rgba(15, 23, 42, 0.7)" : accents.bg,
                      border: `1px solid ${isDark ? "rgba(56, 189, 248, 0.16)" : accents.border}`,
                    }}
                  >
                    <p className="font-heading font-extrabold text-sm sm:text-base text-foreground leading-none flex items-center justify-center gap-1.5">
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: accents.dot }}
                      />
                      {stat.value}
                    </p>
                    <p className="text-[9px] font-semibold uppercase tracking-wider text-muted-foreground mt-1">
                      {stat.label}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Interactive Coura Mascot Companion */}
            <CouraCompanion
              mood={activeMood}
              onPoke={handlePokeCoura}
              pokeCount={pokeCount}
            />
          </motion.section>

          {/* Link Hub Section */}
          <section className="mt-5 space-y-3" aria-label="Official Links">
            {/* 1. Featured Spotlight: Portfolio */}
            <FeaturedPortfolioCard
              item={BIO_LINKS.portfolio}
              onHover={setHoveredLink}
            />

            {/* 2. Bento Grid: LinkedIn, GitHub, Instagram, WhatsApp */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {bentoItems.map((item, idx) => (
                <BioLinkCard
                  key={item.id}
                  item={item}
                  index={idx}
                  onHover={setHoveredLink}
                />
              ))}

              {/* 3. Full-Width Gmail Card with Copy Action */}
              <BioLinkCard
                item={BIO_LINKS.gmail}
                index={4}
                fullWidth
                copyValue={BIO_PROFILE.email}
                onHover={setHoveredLink}
              />
            </div>
          </section>

          {/* Footer with Yawning Coura */}
          <footer className="mt-8 pt-5 border-t border-blue-300/70 dark:border-sky-500/20 flex flex-col items-center gap-2 text-center">
            <div className="flex items-center gap-2">
              <img
                src="/Coura - Yawn.png"
                alt="Coura mascot resting"
                className="w-9 h-auto opacity-85 hover:opacity-100 hover:scale-110 transition-all duration-300 select-none"
                draggable={false}
              />
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                © {new Date().getFullYear()} {BIO_PROFILE.name}
              </span>
            </div>
            <p className="text-[11px] font-mono">
              <a
                href={BIO_PROFILE.portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-700 dark:text-sky-400 font-semibold hover:underline"
              >
                mrakha.my.id
              </a>
            </p>
          </footer>
        </main>

        {/* QR Code & Share Modal */}
        <BioQrModal open={qrOpen} onClose={() => setQrOpen(false)} />
      </div>
    </>
  );
}
