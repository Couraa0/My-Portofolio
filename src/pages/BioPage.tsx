import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { QRCodeSVG } from "qrcode.react";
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
  RotateCw,
  Share2,
  Linkedin,
  UserPlus,
  ArrowUp,
  Github,
  Instagram,
  Mail,
  Globe,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { useTheme } from "@/components/theme-provider";
import { useCVLink } from "@/hooks/useCVLink";
import { trackEvent } from "@/lib/ga";
import { logActivity } from "@/lib/logger";
import { downloadRakhaVCard } from "@/lib/vcard";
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
import { FeaturedHighlightStrip } from "@/components/bio/FeaturedHighlightStrip";

type QrTargetKey = "linkedin" | "instagram" | "portfolio";

const QR_TARGETS: Record<
  QrTargetKey,
  { label: string; handle: string; title: string; url: string; accent: string }
> = {
  linkedin: {
    label: "LinkedIn",
    handle: "linkedin.com/in/rakha05",
    title: "Connect on LinkedIn",
    url: BIO_LINKS.linkedin.url,
    accent: "linear-gradient(135deg, #0A66C2 0%, #0284c7 100%)",
  },
  instagram: {
    label: "Instagram",
    handle: "instagram.com/couraa0",
    title: "Follow on Instagram",
    url: BIO_LINKS.instagram.url,
    accent: "linear-gradient(135deg, #f59e0b 0%, #ec4899 50%, #8b5cf6 100%)",
  },
  portfolio: {
    label: "Portfolio",
    handle: "mrakha.my.id",
    title: "Visit Web Portfolio",
    url: BIO_PROFILE.portfolioUrl,
    accent: "linear-gradient(135deg, #1d4ed8 0%, #0ea5e9 100%)",
  },
};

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
  const [isFlipped, setIsFlipped] = useState(false);
  const [panTilt, setPanTilt] = useState(0);
  const heroSwipedRef = useRef(false);
  const [qrTarget, setQrTarget] = useState<QrTargetKey>("linkedin");
  const [qrOpen, setQrOpen] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedQr, setCopiedQr] = useState(false);
  const [visitedIds, setVisitedIds] = useState<Set<BioLinkId>>(() => new Set());

  const isDark =
    theme === "dark" ||
    (theme === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);

  const toggleTheme = () => {
    setTheme(isDark ? "light" : "dark");
  };

  const handleCopyBioUrl = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    try {
      await navigator.clipboard.writeText(BIO_PROFILE.bioUrl);
      setCopiedUrl(true);
      toast.success("bio.mrakha.my.id link copied to clipboard!");
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      toast.error("Failed to copy link.");
    }
  };

  const activeQr = QR_TARGETS[qrTarget];

  const trackBioClick = (label: string, targetUrl: string) => {
    trackEvent("bio_link_click", "Bio Hub", label);
    logActivity({
      category: "VISITOR",
      level: "INFO",
      action: `Bio Link Click: ${label}`,
      details: `Target: ${targetUrl}`,
      page_url: typeof window !== "undefined" ? window.location.pathname : "/bio",
    });
  };

  const handleSaveContact = () => {
    downloadRakhaVCard();
    toast.success("Contact card (.vcf) downloaded!");
    trackBioClick("Save Contact vCard", "Muhammad_Rakha_Syamputra.vcf");
  };

  const handleCopyQrUrl = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    try {
      await navigator.clipboard.writeText(activeQr.url);
      setCopiedQr(true);
      toast.success(`${activeQr.label} URL copied to clipboard!`);
      trackBioClick(`Copy QR (${activeQr.label})`, activeQr.url);
      setTimeout(() => setCopiedQr(false), 2000);
    } catch {
      toast.error("Failed to copy URL.");
    }
  };

  const handleShareQr = async (e: React.MouseEvent) => {
    e.stopPropagation();
    trackBioClick(`Share QR (${activeQr.label})`, activeQr.url);
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${BIO_PROFILE.name} — ${activeQr.label}`,
          text: `Connect with Muhammad Rakha Syamputra (${activeQr.label})`,
          url: activeQr.url,
        });
      } catch {
        // Cancelled
      }
    } else {
      handleCopyQrUrl();
    }
  };

  const handlePokeCoura = () => {
    const nextCount = pokeCount + 1;
    setPokeCount(nextCount);
    setQuoteIdx((prev) => (prev + 1) % MASCOT_QUOTES.length);
    if (nextCount === 5) {
      toast.success("🎉 Coura Secret Unlocked!", {
        description: "Thanks for stopping by Rakha's official link hub!",
      });
    }
  };

  const markVisited = (id: BioLinkId) => {
    setVisitedIds((prev) => new Set(prev).add(id));
    const item = BIO_LINKS[id];
    if (item) {
      trackBioClick(item.title, item.url);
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

  const heroCardStyle = isDark
    ? {
        background:
          "linear-gradient(145deg, rgba(14, 34, 70, 0.85) 0%, rgba(7, 20, 44, 0.78) 100%)",
        backdropFilter: "blur(24px) saturate(170%)",
        WebkitBackdropFilter: "blur(24px) saturate(170%)",
        border: "1px solid rgba(125, 211, 252, 0.24)",
        boxShadow:
          "0 24px 55px -15px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.14)",
      }
    : {
        background: "rgba(255, 255, 255, 0.97)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        border: "1px solid rgba(255, 255, 255, 1)",
        boxShadow:
          "0 22px 50px -15px rgba(3, 105, 161, 0.28), inset 0 1px 0 rgba(255, 255, 255, 1)",
      };

  const navGlassStyle = isDark
    ? {
        background: "rgba(9, 24, 52, 0.82)",
        backdropFilter: "blur(22px) saturate(170%)",
        WebkitBackdropFilter: "blur(22px) saturate(170%)",
        border: "1px solid rgba(125, 211, 252, 0.24)",
        boxShadow: "0 14px 36px -8px rgba(0, 0, 0, 0.55)",
      }
    : {
        background: "rgba(255, 255, 255, 0.96)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        border: "1px solid rgba(255, 255, 255, 1)",
        boxShadow:
          "0 14px 36px -8px rgba(3, 105, 161, 0.24), inset 0 1px 0 rgba(255, 255, 255, 1)",
      };

  return (
    <>
      <Helmet>
        <title>Muhammad Rakha Syamputra — Official Links Hub | bio.mrakha.my.id</title>
        <meta
          name="description"
          content="Official links hub for Muhammad Rakha Syamputra (IT Project Manager, Product Manager & Software Developer). Connect via Portfolio, LinkedIn, GitHub, Instagram, Gmail, and WhatsApp."
        />
        <link rel="canonical" href="https://bio.mrakha.my.id/" />
        <meta property="og:title" content="Muhammad Rakha Syamputra — Official Links Hub" />
        <meta
          property="og:description"
          content="IT Project Manager · Product Manager · Software Developer. Connect directly with Rakha."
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

        {/* Desktop Ambient Floating 3D Mascot Stickers */}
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
            <p className="text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-sky-400">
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
          <div className="w-10 h-10 rounded-full overflow-hidden border border-slate-200 dark:border-sky-400/25 shadow-sm shrink-0">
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
              Tap Hero Card
            </p>
            <p className="text-xs font-bold text-slate-900 dark:text-white">Flip Card for QR ↻</p>
          </div>
        </motion.div>

        {/* Fixed Floating White Navbar */}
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
                  title="Back to Portfolio"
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
              <span className="hidden sm:inline-flex text-[10px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-sky-500/15 text-blue-700 dark:text-sky-300 border border-slate-200 dark:border-sky-400/20">
                {BIO_PROFILE.domain}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <BioMusicPill />

              <button
                onClick={() => handleCopyBioUrl()}
                aria-label="Copy Bio Link"
                title="Copy bio.mrakha.my.id"
                className="w-8 h-8 rounded-full border border-slate-200 dark:border-sky-400/25 bg-slate-50 dark:bg-slate-950/60 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200 transition-colors shadow-sm"
              >
                {copiedUrl ? (
                  <Check size={14} style={{ color: "#10b981" }} />
                ) : (
                  <Copy size={14} />
                )}
              </button>

              <button
                onClick={() => setQrOpen(true)}
                aria-label="Show QR Code"
                title="QR Code & Share"
                className="w-8 h-8 rounded-full border border-slate-200 dark:border-sky-400/25 bg-slate-50 dark:bg-slate-950/60 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200 transition-colors shadow-sm"
              >
                <QrCode size={15} />
              </button>

              <button
                onClick={toggleTheme}
                aria-label="Toggle Light or Dark theme"
                title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
                className="w-8 h-8 rounded-full border border-slate-200 dark:border-sky-400/25 bg-slate-50 dark:bg-slate-950/60 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200 transition-colors shadow-sm"
              >
                {isDark ? <Sun size={15} style={{ color: "#fbbf24" }} /> : <Moon size={15} />}
              </button>
            </div>
          </div>
        </motion.header>

        {/* Main Centered Hub */}
        <main className="relative z-10 w-full max-w-[560px] mx-auto px-4 pt-20 pb-10 sm:pt-24 sm:pb-12">
          {/* Simple Modern 3D Flippable & Swipeable Hero Card */}
          <div style={{ perspective: 1400 }}>
            <motion.div
              animate={{ rotateY: (isFlipped ? 180 : 0) + panTilt }}
              transition={
                panTilt !== 0
                  ? { duration: 0.05 }
                  : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
              }
              onPan={(_e, info) => {
                if (Math.abs(info.offset.x) > 8) {
                  const clamped = Math.max(-28, Math.min(28, info.offset.x * 0.22));
                  setPanTilt(clamped);
                }
              }}
              onPanEnd={(_e, info) => {
                setPanTilt(0);
                if (Math.abs(info.offset.x) >= 48 || Math.abs(info.velocity.x) >= 350) {
                  heroSwipedRef.current = true;
                  setIsFlipped((prev) => !prev);
                  setTimeout(() => {
                    heroSwipedRef.current = false;
                  }, 160);
                }
              }}
              style={{ transformStyle: "preserve-3d", touchAction: "pan-y" }}
              className="relative w-full"
            >
              {/* ═════ FRONT FACE: SIMPLE MODERN HERO ═════ */}
              <section
                onClick={() => {
                  if (heroSwipedRef.current) return;
                  setIsFlipped(true);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setIsFlipped(true);
                  }
                }}
                aria-label="Rakha profile card — click or swipe to flip to QR code"
                className="relative rounded-[2rem] p-5 sm:p-6 cursor-pointer select-none overflow-hidden"
                style={{
                  ...heroCardStyle,
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                  pointerEvents: isFlipped ? "none" : "auto",
                }}
              >
                {/* Thin Top Accent Bar */}
                <div
                  className="absolute top-0 left-14 right-14 h-1 rounded-b-full"
                  style={{
                    background:
                      "linear-gradient(90deg, hsl(250 84% 60%), hsl(196 100% 47%), hsl(344 85% 60%), hsl(37 100% 50%))",
                  }}
                />

                {/* Top Meta Row: Status & Flip Hint */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold border"
                    style={{
                      backgroundColor: isDark
                        ? "rgba(16, 185, 129, 0.14)"
                        : "rgba(16, 185, 129, 0.1)",
                      borderColor: "rgba(16, 185, 129, 0.28)",
                      color: isDark ? "#34d399" : "#047857",
                    }}
                  >
                    <span
                      className="relative inline-flex items-center justify-center shrink-0"
                      style={{ width: 8, height: 8 }}
                    >
                      <span
                        className="absolute inset-0 rounded-full animate-ping"
                        style={{ backgroundColor: "rgba(16, 185, 129, 0.6)" }}
                      />
                      <svg
                        width="6"
                        height="6"
                        viewBox="0 0 6 6"
                        className="relative block"
                        aria-hidden="true"
                      >
                        <circle cx="3" cy="3" r="3" fill="#10b981" />
                      </svg>
                    </span>
                    Available for Work
                  </span>

                  <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-sky-300 border border-slate-200 dark:border-sky-400/20 hover:bg-slate-200/70 transition-colors">
                    <RotateCw size={10} className="text-blue-600 dark:text-sky-400" />
                    <span>Tap / Swipe Flip</span>
                  </span>
                </div>

                {/* Clean Centered Profile Identity */}
                <div className="mt-4 flex flex-col items-center text-center">
                  {/* Minimalist Portrait with Floating Coura Video Orb */}
                  <div className="relative">
                    <div
                      className="w-24 h-24 sm:w-28 sm:h-28 rounded-full p-[2.5px] shadow-lg"
                      style={{
                        background:
                          "linear-gradient(135deg, #2563eb 0%, #38bdf8 50%, #6366f1 100%)",
                      }}
                    >
                      <div className="w-full h-full rounded-full bg-slate-50 dark:bg-slate-900 overflow-hidden flex items-end justify-center">
                        <img
                          src="/Rakha-Formal-NoBg.png"
                          alt={BIO_PROFILE.name}
                          className="w-full h-full object-contain object-bottom scale-110 select-none"
                          draggable={false}
                        />
                      </div>
                    </div>

                    <div
                      className="w-9 h-9 rounded-full overflow-hidden absolute -bottom-1 -right-1 border-2 border-white dark:border-slate-900 shadow-md bg-white pointer-events-none select-none"
                    >
                      <video
                        src="/Coura-Gif.mp4"
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  {/* Name & Verified */}
                  <h1 className="mt-3.5 font-heading font-extrabold text-xl sm:text-2xl tracking-tight text-slate-900 dark:text-white flex items-center justify-center gap-1.5">
                    <span>{BIO_PROFILE.name}</span>
                    <CheckCircle2
                      size={17}
                      className="text-blue-600 dark:text-sky-400 shrink-0 fill-blue-500/15"
                      aria-label="Verified"
                    />
                  </h1>

                  {/* Fixed-width Role Pill & Location */}
                  <div className="mt-2.5 flex flex-col items-center gap-1.5">
                    <div className="inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-sky-400/20 text-blue-700 dark:text-sky-300">
                      <Sparkles size={11} className="text-blue-600 dark:text-sky-400 shrink-0" />
                      <span className="inline-block w-[158px] text-center whitespace-nowrap overflow-hidden">
                        <TypingRole roles={BIO_PROFILE.roles} />
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      <MapPin size={11} className="text-blue-600 dark:text-sky-400" />
                      {BIO_PROFILE.location}
                    </span>
                  </div>

                  <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 mt-2.5 max-w-md leading-relaxed">
                    {BIO_PROFILE.tagline}
                  </p>

                  {/* Primary Action CTAs */}
                  <div
                    className="mt-4 flex flex-wrap items-center justify-center gap-2.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <a
                      href={BIO_PROFILE.portfolioUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackBioClick("Hero: Explore Portfolio", BIO_PROFILE.portfolioUrl)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold text-white shadow-md shadow-blue-600/20 hover:opacity-95 active:scale-95 transition-all"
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
                      onClick={() => trackBioClick("Hero: View Resume", cvLink)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold text-slate-800 dark:text-white bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-sky-400/25 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-all active:scale-95"
                    >
                      <FileText size={13} className="text-blue-600 dark:text-sky-400" />
                      <span>View Resume</span>
                    </a>

                    <button
                      type="button"
                      onClick={handleSaveContact}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold text-slate-800 dark:text-white bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-sky-400/25 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-all active:scale-95"
                    >
                      <UserPlus size={13} className="text-blue-600 dark:text-sky-400" />
                      <span>Save Contact</span>
                    </button>
                  </div>
                </div>

                {/* Interactive Coura Mascot Companion (Stop Propagation so poking Coura works) */}
                <div onClick={(e) => e.stopPropagation()}>
                  <CouraCompanion
                    mood={activeMood}
                    isDark={isDark}
                    onPoke={handlePokeCoura}
                    pokeCount={pokeCount}
                  />
                </div>
              </section>

              {/* ═════ BACK FACE: MULTI-QR SHARE CARD ═════ */}
              <section
                onClick={() => {
                  if (heroSwipedRef.current) return;
                  setIsFlipped(false);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setIsFlipped(false);
                  }
                }}
                aria-label={`${activeQr.label} QR Code — click to flip back to profile`}
                className="absolute inset-0 rounded-[2rem] p-5 sm:p-6 cursor-pointer select-none flex flex-col justify-between overflow-hidden"
                style={{
                  ...heroCardStyle,
                  transform: "rotateY(180deg)",
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                  pointerEvents: isFlipped ? "auto" : "none",
                }}
              >
                {/* Thin Top Accent Bar */}
                <div
                  className="absolute top-0 left-14 right-14 h-1 rounded-b-full"
                  style={{ background: activeQr.accent }}
                />

                {/* Top Header Row */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-slate-100 dark:bg-slate-800/80 text-blue-700 dark:text-sky-300 border border-slate-200 dark:border-sky-400/20">
                    {activeQr.handle}
                  </span>

                  <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-sky-300 border border-slate-200 dark:border-sky-400/20 hover:bg-slate-200/70 transition-colors">
                    <RotateCw size={10} />
                    <span>Flip Back</span>
                  </span>
                </div>

                {/* Multi-QR Switcher Pills */}
                <div
                  className="mx-auto mt-2 p-1 rounded-full bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-sky-400/20 inline-flex items-center gap-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  {(Object.keys(QR_TARGETS) as QrTargetKey[]).map((key) => {
                    const active = qrTarget === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          setQrTarget(key);
                          setCopiedQr(false);
                        }}
                        className={`px-3 py-1 rounded-full text-[10px] font-bold transition-all ${
                          active
                            ? "text-white shadow-sm"
                            : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                        }`}
                        style={active ? { background: QR_TARGETS[key].accent } : undefined}
                      >
                        {QR_TARGETS[key].label}
                      </button>
                    );
                  })}
                </div>

                {/* Centered QR Code Display */}
                <div className="flex flex-col items-center justify-center text-center my-auto py-1.5">
                  <div className="relative">
                    <img
                      src="/Coura - Peak.png"
                      alt="Coura peeking at QR"
                      className="w-12 h-auto absolute -top-7 -right-6 drop-shadow-md pointer-events-none select-none"
                      draggable={false}
                    />
                    <div className="p-3 rounded-2xl bg-white border border-slate-200 shadow-lg">
                      <QRCodeSVG
                        value={activeQr.url}
                        size={156}
                        bgColor="#ffffff"
                        fgColor="#0f172a"
                        level="H"
                        imageSettings={{
                          src: "/letter-r.png",
                          height: 30,
                          width: 30,
                          excavate: true,
                        }}
                      />
                    </div>
                  </div>

                  <h2 className="mt-3 font-heading font-extrabold text-base text-slate-900 dark:text-white">
                    {activeQr.title}
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Scan QR code or tap card to flip back
                  </p>
                </div>

                {/* Bottom Share Actions */}
                <div
                  className="grid grid-cols-2 gap-2.5 pt-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={handleCopyQrUrl}
                    className="flex items-center justify-center gap-2 rounded-xl py-2.5 px-3 text-xs font-bold border border-slate-200 dark:border-sky-400/25 bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200/70 dark:hover:bg-slate-800 text-slate-800 dark:text-white transition-all active:scale-95"
                  >
                    {copiedQr ? (
                      <Check size={14} style={{ color: "#10b981" }} />
                    ) : (
                      <Copy size={14} />
                    )}
                    <span>{copiedQr ? "Copied!" : `Copy ${activeQr.label}`}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleShareQr}
                    className="flex items-center justify-center gap-2 rounded-xl py-2.5 px-3 text-xs font-bold text-white shadow-md shadow-blue-500/25 transition-all hover:opacity-95 active:scale-95"
                    style={{ background: activeQr.accent }}
                  >
                    <Share2 size={14} />
                    <span>Share {activeQr.label}</span>
                  </button>
                </div>
              </section>
            </motion.div>
          </div>

          {/* Link Hub Section — Frosted Glass Bento Cards */}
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

          {/* Swipeable Featured Projects & Awards Highlight Carousel */}
          <div className="mt-4">
            <FeaturedHighlightStrip
              isDark={isDark}
              onTrackClick={(title, url) => trackBioClick(title, url)}
            />
          </div>

          {/* Upgraded Modern Footer Card */}
          <footer
            className="mt-6 rounded-3xl p-4 sm:p-5 relative overflow-hidden"
            style={heroCardStyle}
          >
            <div
              className="absolute top-0 left-12 right-12 h-[2px] rounded-b-full opacity-75"
              style={{
                background:
                  "linear-gradient(90deg, transparent, #2563eb, #0ea5e9, transparent)",
              }}
            />

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              {/* Brand & Mascot */}
              <div className="flex items-center gap-3">
                <img
                  src="/Coura - Yawn.png"
                  alt="Coura mascot resting"
                  className="w-11 h-auto opacity-95 hover:scale-110 transition-transform duration-300 select-none drop-shadow-sm"
                  draggable={false}
                />
                <div className="text-left">
                  <div className="flex items-center gap-2">
                    <span className="font-heading font-extrabold text-base text-gradient">
                      {BIO_PROFILE.shortName}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-sky-300 border border-slate-200 dark:border-sky-400/20">
                      {BIO_PROFILE.domain}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    © {new Date().getFullYear()} {BIO_PROFILE.name}
                  </p>
                </div>
              </div>

              {/* Quick Social Icons + Back to Top */}
              <div className="flex items-center gap-1.5">
                {[
                  { icon: Globe, url: BIO_PROFILE.portfolioUrl, label: "Portfolio" },
                  { icon: Linkedin, url: BIO_LINKS.linkedin.url, label: "LinkedIn" },
                  { icon: Github, url: BIO_LINKS.github.url, label: "GitHub" },
                  { icon: Instagram, url: BIO_LINKS.instagram.url, label: "Instagram" },
                  { icon: Mail, url: BIO_LINKS.gmail.url, label: "Gmail" },
                ].map((s) => {
                  const Icon = s.icon;
                  return (
                    <a
                      key={s.label}
                      href={s.url}
                      target={s.url.startsWith("mailto:") ? undefined : "_blank"}
                      rel={s.url.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                      aria-label={s.label}
                      title={s.label}
                      onClick={() => trackBioClick(`Footer: ${s.label}`, s.url)}
                      className="w-8 h-8 rounded-full border border-slate-200 dark:border-sky-400/20 bg-slate-50 dark:bg-slate-800/80 hover:bg-blue-600 hover:text-white hover:border-blue-600 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-all"
                    >
                      <Icon size={13} />
                    </a>
                  );
                })}

                <button
                  type="button"
                  onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                  aria-label="Back to top"
                  title="Back to top"
                  className="ml-1 inline-flex items-center gap-1 h-8 px-2.5 rounded-full text-[10px] font-bold text-white shadow-sm hover:opacity-95 active:scale-95 transition-all"
                  style={{
                    background: "linear-gradient(135deg, #2563eb 0%, #0ea5e9 100%)",
                  }}
                >
                  <ArrowUp size={12} />
                  <span>Top</span>
                </button>
              </div>
            </div>
          </footer>
        </main>

        {/* QR Code & Share Modal (from Navbar button) */}
        <BioQrModal open={qrOpen} onClose={() => setQrOpen(false)} />
      </div>
    </>
  );
}
