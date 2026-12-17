import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Helmet } from "react-helmet-async";
import {
  Sun,
  Moon,
  QrCode,
  Sparkles,
  MapPin,
  CheckCircle2,
  ArrowLeft,
  Copy,
  Check,
  Layers,
  Share2,
  PhoneCall,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { useTheme } from "@/components/theme-provider";
import CursorSpotlight from "@/components/CursorSpotlight";
import {
  BIO_LINKS,
  BIO_PROFILE,
  DEFAULT_MASCOT_MOOD,
  MASCOT_QUOTES,
  type BioCategory,
  type BioLinkId,
  type BioLinkItem,
} from "@/data/bioLinks";
import { CouraCompanion } from "@/components/bio/CouraCompanion";
import { FeaturedPortfolioCard, BioLinkCard } from "@/components/bio/BioLinkCard";
import { BioQrModal } from "@/components/bio/BioQrModal";
import { BioMusicPill } from "@/components/bio/BioMusicPill";
import { BioHalftoneBackground } from "@/components/bio/BioHalftoneBackground";
import { TiltGlassCard } from "@/components/bio/TiltGlassCard";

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

const FILTER_TABS: { id: BioCategory; label: string; count: number; icon: typeof Layers }[] = [
  { id: "all", label: "All Links", count: 6, icon: Layers },
  { id: "social", label: "Social & Work", count: 4, icon: Share2 },
  { id: "contact", label: "Direct Contact", count: 2, icon: PhoneCall },
];

interface BioPageProps {
  isSubdomain?: boolean;
}

export default function BioPage({ isSubdomain = false }: BioPageProps) {
  const { theme, setTheme } = useTheme();
  const [hoveredLink, setHoveredLink] = useState<BioLinkItem | null>(null);
  const [quoteIdx, setQuoteIdx] = useState<number>(-1);
  const [pokeCount, setPokeCount] = useState(0);
  const [qrOpen, setQrOpen] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [activeCategory, setActiveCategory] = useState<BioCategory>("all");
  const [visitedIds, setVisitedIds] = useState<Set<BioLinkId>>(() => new Set());

  const isDark =
    theme === "dark" ||
    (theme === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);

  const toggleTheme = () => {
    setTheme(isDark ? "light" : "dark");
  };

  const handleCopyBioUrl = async () => {
    try {
      await navigator.clipboard.writeText(BIO_PROFILE.bioUrl);
      setCopiedUrl(true);
      toast.success("Link bio.mrakha.my.id berhasil disalin!");
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      toast.error("Gagal menyalin link.");
    }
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

  const markVisited = (id: BioLinkId) => {
    setVisitedIds((prev) => new Set(prev).add(id));
  };

  const activeMood = hoveredLink
    ? hoveredLink.mascot
    : quoteIdx >= 0
      ? MASCOT_QUOTES[quoteIdx]
      : DEFAULT_MASCOT_MOOD;

  const showPortfolio = activeCategory === "all" || activeCategory === "social";
  const allBentoItems: BioLinkItem[] = [
    BIO_LINKS.linkedin,
    BIO_LINKS.github,
    BIO_LINKS.instagram,
    BIO_LINKS.whatsapp,
  ];
  const visibleBentoItems =
    activeCategory === "all"
      ? allBentoItems
      : allBentoItems.filter((item) => item.category === activeCategory);
  const showGmail = activeCategory === "all" || activeCategory === "contact";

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
          backgroundColor: isDark ? "#071b36" : "#17adf2",
        }}
      >
        <CursorSpotlight />

        {/* Vibrant Sky-Blue Halftone Dot-Matrix Background Elements */}
        <BioHalftoneBackground isDark={isDark} />

        {/* Desktop Ambient Floating 3D Mascot Glass Stickers */}
        <motion.div
          animate={{ y: [0, -12, 0], rotate: [-4, 4, -4] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
          className="hidden xl:flex fixed left-10 top-36 z-10 pointer-events-none items-center gap-2.5 px-3 py-2 rounded-2xl bg-white/75 dark:bg-slate-900/75 backdrop-blur-xl border border-white/80 dark:border-sky-400/20 shadow-xl"
        >
          <img
            src="/Coura - Halo.png"
            alt="Coura floating sticker"
            className="w-11 h-11 object-contain drop-shadow-md"
            draggable={false}
          />
          <div className="text-left pr-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-sky-400">
              Official Hub
            </p>
            <p className="text-xs font-semibold text-foreground">6 Verified Links</p>
          </div>
        </motion.div>

        <motion.div
          animate={{ y: [0, 12, 0], rotate: [3, -3, 3] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="hidden xl:flex fixed right-10 bottom-24 z-10 pointer-events-none items-center gap-2.5 px-3 py-2 rounded-2xl bg-white/75 dark:bg-slate-900/75 backdrop-blur-xl border border-white/80 dark:border-sky-400/20 shadow-xl"
        >
          <div className="w-10 h-10 rounded-full overflow-hidden border border-white/80 shadow-sm shrink-0">
            <video
              src="/Coura-Gif.mp4"
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover"
            />
          </div>
          <div className="text-left pr-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-sky-400">
              Interactive 3D
            </p>
            <p className="text-xs font-semibold text-foreground">Hover any card ✨</p>
          </div>
        </motion.div>

        {/* Fixed Floating Frosted Glass Navbar */}
        <motion.header
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed top-0 left-0 right-0 z-40 px-4 pt-3 sm:pt-4 pointer-events-none"
        >
          <div
            className="max-w-[548px] mx-auto pointer-events-auto flex items-center justify-between gap-2 px-3 py-2 rounded-full bg-white/75 dark:bg-slate-900/80 backdrop-blur-2xl border border-white/85 dark:border-sky-400/25"
            style={{
              boxShadow:
                "0 12px 32px -8px rgba(12, 74, 110, 0.24), inset 0 1px 0 rgba(255,255,255,0.85)",
            }}
          >
            <div className="flex items-center gap-2 pl-1.5">
              {!isSubdomain ? (
                <Link
                  to="/"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-foreground transition-colors"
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
              <span className="hidden sm:inline-flex text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-700 dark:text-sky-300 border border-blue-500/20">
                {BIO_PROFILE.domain}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <BioMusicPill />

              <button
                onClick={handleCopyBioUrl}
                aria-label="Salin Link Bio"
                title="Copy bio.mrakha.my.id"
                className="w-8 h-8 rounded-full border border-slate-200/80 dark:border-sky-400/25 bg-white/75 dark:bg-slate-950/60 hover:bg-white flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-foreground transition-colors shadow-sm"
              >
                {copiedUrl ? (
                  <Check size={14} style={{ color: "#10b981" }} />
                ) : (
                  <Copy size={14} />
                )}
              </button>

              <button
                onClick={() => setQrOpen(true)}
                aria-label="Tampilkan QR Code"
                title="QR Code & Bagikan"
                className="w-8 h-8 rounded-full border border-slate-200/80 dark:border-sky-400/25 bg-white/75 dark:bg-slate-950/60 hover:bg-white flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-foreground transition-colors shadow-sm"
              >
                <QrCode size={15} />
              </button>

              <button
                onClick={toggleTheme}
                aria-label="Ganti tema Light atau Dark"
                title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
                className="w-8 h-8 rounded-full border border-slate-200/80 dark:border-sky-400/25 bg-white/75 dark:bg-slate-950/60 hover:bg-white flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-foreground transition-colors shadow-sm"
              >
                {isDark ? <Sun size={15} style={{ color: "#fbbf24" }} /> : <Moon size={15} />}
              </button>
            </div>
          </div>
        </motion.header>

        {/* Main Centered Hub */}
        <main className="relative z-10 w-full max-w-[580px] mx-auto px-4 pt-20 pb-10 sm:pt-24 sm:pb-12">
          {/* 3D Tiltable Glass Hero Profile Card */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05 }}
          >
            <TiltGlassCard
              maxTilt={3}
              glowColor="rgba(56, 189, 248, 0.25)"
              className="rounded-3xl"
            >
              <section
                className="relative rounded-3xl bg-white/78 dark:bg-slate-900/75 backdrop-blur-2xl border border-white/85 dark:border-sky-400/25 p-5 sm:p-6 overflow-hidden"
                style={{
                  boxShadow:
                    "0 24px 60px -15px rgba(12, 74, 110, 0.3), inset 0 1px 0 rgba(255,255,255,0.9)",
                }}
              >
                {/* Signature Rainbow Accent Bar */}
                <div
                  className="absolute top-0 left-10 right-10 h-1 rounded-b-full"
                  style={{
                    background:
                      "linear-gradient(90deg, hsl(250 84% 60%), hsl(196 100% 47%), hsl(344 85% 60%), hsl(37 100% 50%))",
                  }}
                />

                <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-5 pt-1">
                  {/* 3D Avatar Portrait with Floating Animated Coura Orb */}
                  <div className="relative shrink-0" style={{ transform: "translateZ(24px)" }}>
                    <div
                      className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl p-[2.5px] shadow-xl shadow-blue-600/25"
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

                    {/* Floating 3D Animated Coura Video Badge */}
                    <motion.div
                      animate={{ y: [0, -5, 0], rotate: [0, 4, 0] }}
                      transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
                      className="w-10 h-10 rounded-2xl overflow-hidden absolute -bottom-2 -right-2 border-2 border-white dark:border-slate-900 shadow-lg shadow-blue-600/30 pointer-events-none select-none bg-white"
                    >
                      <video
                        src="/Coura-Gif.mp4"
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="w-full h-full object-cover"
                      />
                    </motion.div>
                  </div>

                  {/* Profile Identity */}
                  <div className="flex-1 text-center sm:text-left min-w-0">
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-2">
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold border"
                        style={{
                          backgroundColor: "rgba(16, 185, 129, 0.14)",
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
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                        <MapPin size={11} className="text-blue-600 dark:text-sky-400" />
                        {BIO_PROFILE.location}
                      </span>
                    </div>

                    <h1 className="font-heading font-extrabold text-xl sm:text-2xl tracking-tight text-foreground flex items-center justify-center sm:justify-start gap-1.5">
                      <span>{BIO_PROFILE.name}</span>
                      <CheckCircle2
                        size={17}
                        className="text-blue-600 shrink-0 fill-blue-500/15"
                        aria-label="Verified"
                      />
                    </h1>

                    {/* Animated Typing Role Pill */}
                    <div className="mt-2 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold border border-blue-500/25 bg-white/80 dark:bg-sky-500/10 text-blue-700 dark:text-sky-300 shadow-sm">
                      <Sparkles size={11} />
                      <span className="min-w-[140px] text-left">
                        <TypingRole roles={BIO_PROFILE.roles} />
                      </span>
                    </div>

                    <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 mt-2.5 leading-relaxed">
                      {BIO_PROFILE.tagline}
                    </p>
                  </div>
                </div>

                {/* Mini Stat Pills Row */}
                <div className="relative z-10 grid grid-cols-3 gap-2.5 mt-5 pt-4 border-t border-slate-900/[0.08] dark:border-sky-400/15">
                  {BIO_PROFILE.stats.map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-2xl py-2.5 px-2 text-center bg-white/75 dark:bg-slate-950/65 border border-white/90 dark:border-sky-400/15 shadow-sm transition-transform duration-200 hover:-translate-y-0.5"
                    >
                      <p className="font-heading font-extrabold text-sm sm:text-base text-foreground leading-none flex items-center justify-center gap-1.5">
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: stat.dotHex }}
                        />
                        {stat.value}
                      </p>
                      <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-1">
                        {stat.label}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Interactive Coura Mascot Companion */}
                <div className="relative z-10">
                  <CouraCompanion
                    mood={activeMood}
                    onPoke={handlePokeCoura}
                    pokeCount={pokeCount}
                  />
                </div>
              </section>
            </TiltGlassCard>
          </motion.div>

          {/* Interactive Frosted Glass Category Filter Dock */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.12 }}
            className="mt-5 mb-3.5 p-1.5 rounded-2xl bg-white/55 dark:bg-slate-900/60 backdrop-blur-2xl border border-white/75 dark:border-sky-400/20 shadow-lg shadow-blue-900/10 flex items-center gap-1"
            role="tablist"
            aria-label="Filter kategori link"
          >
            {FILTER_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(tab.id)}
                  className={`relative flex-1 py-2 px-2.5 rounded-xl text-[11px] sm:text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 ${
                    active
                      ? "text-blue-700 dark:text-white"
                      : "text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="bio-filter-pill"
                      transition={{ type: "spring", stiffness: 360, damping: 28 }}
                      className="absolute inset-0 rounded-xl bg-white dark:bg-blue-600 shadow-sm border border-white/90 dark:border-sky-400/30"
                    />
                  )}
                  <Icon size={13} className="relative z-10 shrink-0" />
                  <span className="relative z-10 truncate">{tab.label}</span>
                  <span
                    className={`relative z-10 text-[9px] font-mono px-1.5 py-0.2 rounded-full ${
                      active
                        ? "bg-blue-500/15 text-blue-700 dark:bg-white/20 dark:text-white"
                        : "bg-white/60 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </motion.div>

          {/* Link Hub Section */}
          <section className="space-y-3.5" aria-label="Official Links">
            <AnimatePresence mode="popLayout">
              {/* 1. Featured Spotlight Browser Card: Portfolio */}
              {showPortfolio && (
                <FeaturedPortfolioCard
                  key="portfolio"
                  item={BIO_LINKS.portfolio}
                  onHover={setHoveredLink}
                  visited={visitedIds.has("portfolio")}
                  onVisit={markVisited}
                />
              )}

              {/* 2. Asymmetric Bento Grid: LinkedIn, GitHub, Instagram, WhatsApp & Gmail */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {visibleBentoItems.map((item, idx) => (
                  <BioLinkCard
                    key={item.id}
                    item={item}
                    index={idx}
                    fullWidth={activeCategory === "all" && item.id === "linkedin" ? false : activeCategory !== "all"}
                    onHover={setHoveredLink}
                    visited={visitedIds.has(item.id)}
                    onVisit={markVisited}
                  />
                ))}

                {/* 3. Full-Width Airmail Glass Card: Gmail with Copy Action */}
                {showGmail && (
                  <BioLinkCard
                    key="gmail"
                    item={BIO_LINKS.gmail}
                    index={4}
                    fullWidth
                    copyValue={BIO_PROFILE.email}
                    onHover={setHoveredLink}
                    visited={visitedIds.has("gmail")}
                    onVisit={markVisited}
                  />
                )}
              </div>
            </AnimatePresence>
          </section>

          {/* Footer with Yawning Coura */}
          <footer className="mt-8 pt-5 border-t border-white/35 dark:border-sky-500/20 flex flex-col items-center gap-2 text-center">
            <div className="flex items-center gap-2">
              <img
                src="/Coura - Yawn.png"
                alt="Coura mascot resting"
                className="w-9 h-auto opacity-95 hover:opacity-100 hover:scale-110 transition-all duration-300 select-none drop-shadow-sm"
                draggable={false}
              />
              <span className="text-xs font-semibold text-white dark:text-slate-300 drop-shadow-sm">
                © {new Date().getFullYear()} {BIO_PROFILE.name}
              </span>
            </div>
            <p className="text-[11px] font-mono">
              <a
                href={BIO_PROFILE.portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/95 dark:text-sky-400 font-semibold hover:underline drop-shadow-sm"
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
