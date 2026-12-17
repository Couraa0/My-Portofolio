import { useEffect, useState } from "react";
import { motion } from "framer-motion";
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
  ExternalLink,
  FileText,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { useTheme } from "@/components/theme-provider";
import { useCVLink } from "@/hooks/useCVLink";
import CursorSpotlight from "@/components/CursorSpotlight";
import {
  BIO_LINKS,
  BIO_PROFILE,
  DEFAULT_MASCOT_MOOD,
  MASCOT_QUOTES,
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

interface BioPageProps {
  isSubdomain?: boolean;
}

export default function BioPage({ isSubdomain = false }: BioPageProps) {
  const { theme, setTheme } = useTheme();
  const { cvLink } = useCVLink();
  const [hoveredLink, setHoveredLink] = useState<BioLinkItem | null>(null);
  const [quoteIdx, setQuoteIdx] = useState<number>(-1);
  const [pokeCount, setPokeCount] = useState(0);
  const [qrOpen, setQrOpen] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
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

  const bentoItems: BioLinkItem[] = [
    BIO_LINKS.linkedin,
    BIO_LINKS.github,
    BIO_LINKS.instagram,
    BIO_LINKS.whatsapp,
  ];

  const heroGlassStyle = isDark
    ? {
        background:
          "linear-gradient(145deg, rgba(14, 34, 70, 0.74) 0%, rgba(7, 20, 44, 0.58) 100%)",
        backdropFilter: "blur(24px) saturate(165%)",
        WebkitBackdropFilter: "blur(24px) saturate(165%)",
        border: "1px solid rgba(125, 211, 252, 0.24)",
        boxShadow:
          "0 26px 60px -15px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.14)",
      }
    : {
        background:
          "linear-gradient(145deg, rgba(255, 255, 255, 0.76) 0%, rgba(255, 255, 255, 0.6) 100%)",
        backdropFilter: "blur(24px) saturate(155%)",
        WebkitBackdropFilter: "blur(24px) saturate(155%)",
        border: "1.5px solid rgba(255, 255, 255, 0.92)",
        boxShadow:
          "0 24px 55px -15px rgba(3, 105, 161, 0.28), inset 0 1.5px 1px rgba(255, 255, 255, 1), inset 0 0 28px rgba(255, 255, 255, 0.5)",
      };

  const navGlassStyle = isDark
    ? {
        background: "rgba(9, 24, 52, 0.76)",
        backdropFilter: "blur(22px) saturate(165%)",
        WebkitBackdropFilter: "blur(22px) saturate(165%)",
        border: "1px solid rgba(125, 211, 252, 0.24)",
        boxShadow: "0 14px 36px -8px rgba(0, 0, 0, 0.55)",
      }
    : {
        background:
          "linear-gradient(135deg, rgba(255, 255, 255, 0.84) 0%, rgba(255, 255, 255, 0.7) 100%)",
        backdropFilter: "blur(22px) saturate(160%)",
        WebkitBackdropFilter: "blur(22px) saturate(160%)",
        border: "1.5px solid rgba(255, 255, 255, 0.92)",
        boxShadow:
          "0 14px 36px -8px rgba(3, 105, 161, 0.24), inset 0 1px 0 rgba(255, 255, 255, 1), inset 0 0 18px rgba(255, 255, 255, 0.4)",
      };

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

        {/* Desktop Ambient Floating 3D Glass Mascot Stickers */}
        <motion.div
          animate={{ y: [0, -12, 0], rotate: [-4, 4, -4] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
          className="hidden xl:flex fixed left-10 top-36 z-10 pointer-events-none items-center gap-2.5 px-3.5 py-2.5 rounded-2xl"
          style={navGlassStyle}
        >
          <img
            src="/Coura - Halo.png"
            alt="Coura floating sticker"
            className="w-11 h-11 object-contain drop-shadow-md"
            draggable={false}
          />
          <div className="text-left pr-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-blue-800 dark:text-sky-400">
              Official Hub
            </p>
            <p className="text-xs font-bold text-slate-900 dark:text-white">6 Verified Links</p>
          </div>
        </motion.div>

        <motion.div
          animate={{ y: [0, 12, 0], rotate: [3, -3, 3] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="hidden xl:flex fixed right-10 bottom-24 z-10 pointer-events-none items-center gap-2.5 px-3.5 py-2.5 rounded-2xl"
          style={navGlassStyle}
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
            <p className="text-[10px] font-bold uppercase tracking-wider text-blue-800 dark:text-sky-400">
              Interactive 3D
            </p>
            <p className="text-xs font-bold text-slate-900 dark:text-white">Hover any card ✨</p>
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
            className="max-w-[548px] mx-auto pointer-events-auto flex items-center justify-between gap-2 px-3 py-2 rounded-full"
            style={navGlassStyle}
          >
            <div className="flex items-center gap-2 pl-1.5">
              {!isSubdomain ? (
                <Link
                  to="/"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white transition-colors"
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
              <span className="hidden sm:inline-flex text-[10px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-white/65 dark:bg-sky-500/15 text-blue-800 dark:text-sky-300 border border-white/80 dark:border-sky-400/20">
                {BIO_PROFILE.domain}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <BioMusicPill />

              <button
                onClick={handleCopyBioUrl}
                aria-label="Salin Link Bio"
                title="Copy bio.mrakha.my.id"
                className="w-8 h-8 rounded-full border border-white/80 dark:border-sky-400/25 bg-white/65 dark:bg-slate-950/60 hover:bg-white flex items-center justify-center text-slate-700 dark:text-slate-200 transition-colors shadow-sm"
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
                className="w-8 h-8 rounded-full border border-white/80 dark:border-sky-400/25 bg-white/65 dark:bg-slate-950/60 hover:bg-white flex items-center justify-center text-slate-700 dark:text-slate-200 transition-colors shadow-sm"
              >
                <QrCode size={15} />
              </button>

              <button
                onClick={toggleTheme}
                aria-label="Ganti tema Light atau Dark"
                title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
                className="w-8 h-8 rounded-full border border-white/80 dark:border-sky-400/25 bg-white/65 dark:bg-slate-950/60 hover:bg-white flex items-center justify-center text-slate-700 dark:text-slate-200 transition-colors shadow-sm"
              >
                {isDark ? <Sun size={15} style={{ color: "#fbbf24" }} /> : <Moon size={15} />}
              </button>
            </div>
          </div>
        </motion.header>

        {/* Main Centered Hub */}
        <main className="relative z-10 w-full max-w-[580px] mx-auto px-4 pt-20 pb-10 sm:pt-24 sm:pb-12">
          {/* Showstopping 3D Pop-Out Glass Hero Stage */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.05 }}
          >
            <TiltGlassCard
              maxTilt={3.2}
              glowColor="rgba(255, 255, 255, 0.32)"
              className="rounded-[2rem]"
            >
              <section className="relative rounded-[2rem] overflow-hidden">
                {/* Random Stabilo / Highlighter Marker Scratches Layer Behind Frosted Glass */}
                <div
                  className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[2rem]"
                  aria-hidden="true"
                >
                  <svg
                    className="w-full h-full"
                    viewBox="0 0 560 480"
                    preserveAspectRatio="xMidYMid slice"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    {/* Stabilo Yellow zig-zag swipe top-left */}
                    <path
                      d="M-15 62 C45 36, 95 78, 165 44 C205 25, 235 62, 265 46"
                      fill="none"
                      stroke="#fde047"
                      strokeWidth="26"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity={isDark ? 0.35 : 0.85}
                    />
                    <path
                      d="M18 96 C78 72, 138 110, 198 82"
                      fill="none"
                      stroke="#facc15"
                      strokeWidth="16"
                      strokeLinecap="round"
                      opacity={isDark ? 0.28 : 0.7}
                    />

                    {/* Stabilo Pink / Coral scratch behind right / Coura */}
                    <path
                      d="M340 28 C395 54, 445 14, 515 48 C545 62, 575 34, 585 52"
                      fill="none"
                      stroke="#fb7185"
                      strokeWidth="22"
                      strokeLinecap="round"
                      opacity={isDark ? 0.32 : 0.75}
                    />
                    <path
                      d="M378 86 L498 52 L418 112 L548 82"
                      fill="none"
                      stroke="#f472b6"
                      strokeWidth="14"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity={isDark ? 0.25 : 0.65}
                    />

                    {/* Stabilo Cyan / Sky slash behind center portrait */}
                    <path
                      d="M150 132 C220 105, 305 148, 390 112"
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth="28"
                      strokeLinecap="round"
                      opacity={isDark ? 0.35 : 0.72}
                    />

                    {/* Stabilo Lime / Mint marker scribble mid-left */}
                    <path
                      d="M-10 250 C48 228, 92 272, 154 242 C188 225, 212 260, 245 246"
                      fill="none"
                      stroke="#4ade80"
                      strokeWidth="22"
                      strokeLinecap="round"
                      opacity={isDark ? 0.28 : 0.7}
                    />

                    {/* Stabilo Violet accent slash mid-right & bottom */}
                    <path
                      d="M365 268 C425 245, 488 288, 568 254"
                      fill="none"
                      stroke="#a78bfa"
                      strokeWidth="24"
                      strokeLinecap="round"
                      opacity={isDark ? 0.3 : 0.68}
                    />
                    <path
                      d="M65 398 C155 372, 245 418, 345 385 C405 365, 465 408, 520 390"
                      fill="none"
                      stroke="#fde047"
                      strokeWidth="24"
                      strokeLinecap="round"
                      opacity={isDark ? 0.22 : 0.65}
                    />
                    <path
                      d="M210 432 C280 412, 340 448, 430 422"
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth="16"
                      strokeLinecap="round"
                      opacity={isDark ? 0.22 : 0.55}
                    />
                  </svg>
                </div>

                {/* Frosted Milky White Glass Overlay over Stabilo Scratches */}
                <div
                  className="relative z-10 rounded-[2rem]"
                  style={heroGlassStyle}
                >
                {/* Top Frosted Hero Stage Banner */}
                <div
                  className="relative h-28 sm:h-32 w-full overflow-hidden border-b"
                  style={{
                    borderColor: isDark
                      ? "rgba(125, 211, 252, 0.16)"
                      : "rgba(255, 255, 255, 0.75)",
                    background: isDark
                      ? "linear-gradient(180deg, rgba(15, 23, 42, 0.55) 0%, rgba(15, 23, 42, 0.2) 100%)"
                      : "linear-gradient(180deg, rgba(255, 255, 255, 0.48) 0%, rgba(255, 255, 255, 0.18) 100%)",
                  }}
                >
                  {/* Signature Rainbow Top Accent Bar */}
                  <div
                    className="absolute top-0 left-12 right-12 h-1 rounded-b-full"
                    style={{
                      background:
                        "linear-gradient(90deg, hsl(250 84% 60%), hsl(196 100% 47%), hsl(344 85% 60%), hsl(37 100% 50%))",
                    }}
                  />

                  {/* Subtle dot/grid texture inside white banner */}
                  <div
                    className="absolute inset-0 opacity-45 pointer-events-none"
                    style={{
                      backgroundSize: "20px 20px",
                      backgroundImage: isDark
                        ? "radial-gradient(rgba(148, 163, 184, 0.22) 1px, transparent 1px)"
                        : "radial-gradient(rgba(148, 163, 184, 0.35) 1px, transparent 1px)",
                    }}
                  />

                  {/* Top Row Badges inside Banner */}
                  <div className="relative z-10 flex items-center justify-between px-4 sm:px-6 pt-4">
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold border shadow-sm"
                      style={{
                        backgroundColor: isDark
                          ? "rgba(16, 185, 129, 0.15)"
                          : "rgba(16, 185, 129, 0.1)",
                        borderColor: "rgba(16, 185, 129, 0.3)",
                        color: isDark ? "#34d399" : "#047857",
                      }}
                    >
                      <span
                        className="relative inline-flex items-center justify-center shrink-0"
                        style={{ width: 9, height: 9 }}
                      >
                        <span
                          className="absolute inset-0 rounded-full animate-ping"
                          style={{ backgroundColor: "rgba(16, 185, 129, 0.6)" }}
                        />
                        <svg
                          width="7"
                          height="7"
                          viewBox="0 0 7 7"
                          className="relative block"
                          aria-hidden="true"
                        >
                          <circle cx="3.5" cy="3.5" r="3.5" fill="#10b981" />
                        </svg>
                      </span>
                      Available for Work
                    </span>

                    <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-sky-400/25 shadow-sm">
                      <MapPin size={10} className="text-slate-500 dark:text-sky-400" />
                      {BIO_PROFILE.location}
                    </span>
                  </div>

                  {/* Waving Coura peeking inside right banner */}
                  <motion.img
                    src="/Coura - Halo.png"
                    alt="Coura waving hello"
                    animate={{ y: [0, -4, 0], rotate: [0, 5, 0] }}
                    transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute right-4 -bottom-2 w-16 sm:w-20 h-auto drop-shadow-xl pointer-events-none select-none opacity-95"
                    draggable={false}
                  />
                </div>

                {/* Main Hero Body with Overlapping Pop-Out Portrait */}
                <div className="relative px-5 sm:px-6 pb-5 sm:pb-6">
                  {/* Overlapping Portrait + Floating 3D Stat Chips */}
                  <div className="relative -mt-14 sm:-mt-16 flex flex-col items-center text-center">
                    <div className="relative flex items-center justify-center">
                      {/* Left Floating Stat Chip (Desktop/Tablet) */}
                      <motion.div
                        animate={{ y: [0, -5, 0] }}
                        transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
                        className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border border-white dark:border-sky-400/25 shadow-lg absolute -left-36 top-8"
                      >
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: "#6366f1" }}
                        />
                        <div className="text-left">
                          <p className="font-heading font-extrabold text-xs text-slate-900 dark:text-white leading-none">
                            3.97
                          </p>
                          <p className="text-[9px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                            GPA
                          </p>
                        </div>
                      </motion.div>

                      {/* Pop-Out Portrait Pedestal */}
                      <div
                        className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-[1.75rem] p-[3px] shadow-2xl"
                        style={{
                          background:
                            "linear-gradient(135deg, #e2e8f0 0%, #ffffff 50%, #cbd5e1 100%)",
                          boxShadow:
                            "0 16px 34px -10px rgba(15, 23, 42, 0.22)",
                        }}
                      >
                        <div className="w-full h-full rounded-[calc(1.75rem-3px)] bg-slate-50 dark:bg-slate-900 overflow-hidden flex items-end justify-center relative">
                          <img
                            src="/Rakha-Formal-NoBg.png"
                            alt={BIO_PROFILE.name}
                            className="w-full h-full object-contain object-bottom scale-110 select-none drop-shadow-md"
                            draggable={false}
                          />
                        </div>

                        {/* Floating 3D Animated Coura Video Orb */}
                        <motion.div
                          animate={{ y: [0, -4, 0], rotate: [0, 4, 0] }}
                          transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
                          className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl overflow-hidden absolute -bottom-2 -right-2 border-2 border-white dark:border-slate-900 shadow-lg bg-white pointer-events-none select-none"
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

                      {/* Right Floating Stat Chip (Desktop/Tablet) */}
                      <motion.div
                        animate={{ y: [0, 5, 0] }}
                        transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
                        className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border border-white dark:border-sky-400/25 shadow-lg absolute -right-40 top-10"
                      >
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: "#0ea5e9" }}
                        />
                        <div className="text-left">
                          <p className="font-heading font-extrabold text-xs text-slate-900 dark:text-white leading-none">
                            20+ Projects
                          </p>
                          <p className="text-[9px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                            3+ Yrs Exp
                          </p>
                        </div>
                      </motion.div>
                    </div>

                    {/* Name & Verified Check */}
                    <h1 className="mt-3.5 font-heading font-extrabold text-xl sm:text-[1.65rem] tracking-tight text-slate-900 dark:text-white flex items-center justify-center gap-1.5">
                      <span>{BIO_PROFILE.name}</span>
                      <CheckCircle2
                        size={18}
                        className="text-blue-600 dark:text-sky-400 shrink-0 fill-white dark:fill-slate-900"
                        aria-label="Verified"
                      />
                    </h1>

                    {/* Typing Role Glass Pill */}
                    <div className="mt-2 inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-bold border border-white/85 dark:border-sky-400/25 bg-white/75 dark:bg-slate-950/65 text-blue-800 dark:text-sky-300 shadow-sm">
                      <Sparkles size={12} className="text-blue-600 dark:text-sky-400" />
                      <span className="min-w-[145px] text-left">
                        <TypingRole roles={BIO_PROFILE.roles} />
                      </span>
                    </div>

                    <p className="text-xs sm:text-[13px] text-slate-800/90 dark:text-slate-200 mt-2.5 max-w-md leading-relaxed font-medium">
                      {BIO_PROFILE.tagline}
                    </p>

                    {/* Quick Hero CTAs */}
                    <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                      <a
                        href={BIO_PROFILE.portfolioUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-white shadow-md shadow-blue-700/25 hover:opacity-95 active:scale-95 transition-all"
                        style={{
                          background:
                            "linear-gradient(135deg, #1d4ed8 0%, #2563eb 55%, #0284c7 100%)",
                        }}
                      >
                        <span>Explore Portfolio</span>
                        <ExternalLink size={12} />
                      </a>

                      <a
                        href={cvLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-slate-800 dark:text-white bg-white dark:bg-slate-950/75 border border-slate-200 dark:border-sky-400/25 hover:bg-slate-50 dark:hover:bg-slate-900 transition-all active:scale-95 shadow-sm"
                      >
                        <FileText size={13} className="text-blue-600 dark:text-sky-400" />
                        <span>Lihat Resume</span>
                      </a>
                    </div>
                  </div>

                  {/* Mobile-only Compact Stat Pills Row */}
                  <div className="grid sm:hidden grid-cols-3 gap-2 mt-4 pt-4 border-t border-white/45 dark:border-sky-400/15">
                    {BIO_PROFILE.stats.map((stat) => (
                      <div
                        key={stat.label}
                        className="rounded-xl py-2 px-2 text-center bg-white/60 dark:bg-slate-950/60 border border-white/80 dark:border-sky-400/15"
                      >
                        <p className="font-heading font-extrabold text-sm text-slate-900 dark:text-white leading-none flex items-center justify-center gap-1">
                          <span
                            className="w-1.5 h-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: stat.dotHex }}
                          />
                          {stat.value}
                        </p>
                        <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mt-1">
                          {stat.label}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Interactive Coura Mascot Companion */}
                  <CouraCompanion
                    mood={activeMood}
                    isDark={isDark}
                    onPoke={handlePokeCoura}
                    pokeCount={pokeCount}
                  />
                </div>
                </div>
              </section>
            </TiltGlassCard>
          </motion.div>

          {/* Link Hub Section — Direct Clean Bento Layout (No Filter Tabs) */}
          <section className="mt-4 space-y-3.5" aria-label="Official Links">
            {/* 1. Featured Spotlight Browser Card: Portfolio */}
            <FeaturedPortfolioCard
              item={BIO_LINKS.portfolio}
              isDark={isDark}
              onHover={setHoveredLink}
              visited={visitedIds.has("portfolio")}
              onVisit={markVisited}
            />

            {/* 2. Bento Grid: LinkedIn, GitHub, Instagram, WhatsApp & Gmail */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {bentoItems.map((item, idx) => (
                <BioLinkCard
                  key={item.id}
                  item={item}
                  isDark={isDark}
                  index={idx}
                  onHover={setHoveredLink}
                  visited={visitedIds.has(item.id)}
                  onVisit={markVisited}
                />
              ))}

              {/* 3. Full-Width Airmail Glass Card: Gmail with Copy Action */}
              <BioLinkCard
                item={BIO_LINKS.gmail}
                isDark={isDark}
                index={4}
                fullWidth
                copyValue={BIO_PROFILE.email}
                onHover={setHoveredLink}
                visited={visitedIds.has("gmail")}
                onVisit={markVisited}
              />
            </div>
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
