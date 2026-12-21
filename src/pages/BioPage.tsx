import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { QRCodeSVG } from "qrcode.react";
import {
  Sun,
  Moon,
  QrCode,
  Briefcase,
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
  Link2,
  MousePointerClick,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { useTheme } from "@/components/layout/theme-provider";
import { useCVLink } from "@/hooks/useCVLink";
import { trackEvent } from "@/lib/ga";
import { logActivity } from "@/lib/logger";
import { downloadRakhaVCard } from "@/lib/vcard";
import CursorSpotlight from "@/components/common/CursorSpotlight";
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
    <span className="inline-flex items-center h-4 leading-4">
      <span>{roles[roleIndex].substring(0, charIndex)}</span>
      <span
        className="inline-block w-[2px] h-[13px] bg-current ml-0.5 shrink-0"
        style={{ animation: "blink 1s step-end infinite" }}
      />
    </span>
  );
}

interface BioSectionHeaderProps {
  icon: typeof Link2;
  title: string;
  badge: string;
  badgeIcon?: typeof Link2;
  isDark: boolean;
}

function BioSectionHeader({
  icon: Icon,
  title,
  badge,
  badgeIcon: BadgeIcon,
  isDark,
}: BioSectionHeaderProps) {
  return (
    <div className="flex items-center gap-2 sm:gap-2.5 mb-2 sm:mb-3 px-0.5 sm:px-1">
      <div
        className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0 border shadow-sm"
        style={
          isDark
            ? {
                background: "rgba(14, 165, 233, 0.16)",
                borderColor: "rgba(125, 211, 252, 0.28)",
                color: "#7dd3fc",
              }
            : {
                background: "rgba(255, 255, 255, 0.26)",
                borderColor: "rgba(255, 255, 255, 0.45)",
                color: "#ffffff",
              }
        }
      >
        <Icon size={14} strokeWidth={2.3} />
      </div>

      <h2 className="font-heading font-extrabold text-sm sm:text-[15px] tracking-tight text-white drop-shadow-sm whitespace-nowrap">
        {title}
      </h2>

      <div
        className="h-px flex-1 min-w-[12px] rounded-full"
        style={{
          background: isDark
            ? "linear-gradient(90deg, rgba(125, 211, 252, 0.35), transparent)"
            : "linear-gradient(90deg, rgba(255, 255, 255, 0.55), transparent)",
        }}
      />

      <span
        className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-tight px-2.5 py-1 rounded-full border shrink-0 whitespace-nowrap shadow-sm"
        style={
          isDark
            ? {
                background: "rgba(15, 36, 74, 0.78)",
                borderColor: "rgba(125, 211, 252, 0.28)",
                color: "#bae6fd",
                backdropFilter: "blur(10px)",
              }
            : {
                background: "rgba(255, 255, 255, 0.24)",
                borderColor: "rgba(255, 255, 255, 0.48)",
                color: "#ffffff",
                backdropFilter: "blur(10px)",
              }
        }
      >
        {BadgeIcon && <BadgeIcon size={11} className="shrink-0 opacity-90" />}
        <span>{badge}</span>
      </span>
    </div>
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
      toast.success("Link copied to clipboard!");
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
        "linear-gradient(145deg, rgba(14, 28, 58, 0.92) 0%, rgba(6, 15, 36, 0.9) 100%)",
      backdropFilter: "blur(24px) saturate(180%)",
      WebkitBackdropFilter: "blur(24px) saturate(180%)",
      border: "1px solid rgba(56, 189, 248, 0.36)",
      boxShadow:
        "0 24px 60px -14px rgba(0, 0, 0, 0.78), 0 0 42px -10px rgba(56, 189, 248, 0.28), 0 0 80px -22px rgba(99, 102, 241, 0.22), inset 0 1px 0 rgba(186, 230, 253, 0.26)",
    }
    : {
      background:
        "linear-gradient(155deg, rgba(255, 255, 255, 0.98) 0%, rgba(244, 249, 255, 0.96) 100%)",
      backdropFilter: "blur(20px)",
      WebkitBackdropFilter: "blur(20px)",
      border: "1px solid rgba(147, 197, 253, 0.72)",
      boxShadow:
        "0 24px 56px -14px rgba(2, 132, 199, 0.32), 0 0 38px -10px rgba(56, 189, 248, 0.28), 0 0 0 1px rgba(255, 255, 255, 0.9), inset 0 1px 0 rgba(255, 255, 255, 1)",
    };

  const renderCardGlowLayers = () => (
    <>
      {/* Holographic Micro-Dot Security Texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: isDark
            ? "radial-gradient(rgba(125, 211, 252, 0.18) 1px, transparent 1px)"
            : "radial-gradient(rgba(37, 99, 235, 0.11) 1px, transparent 1px)",
          backgroundSize: "16px 16px",
          maskImage:
            "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0.85) 15%, rgba(0,0,0,0.2) 85%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0.85) 15%, rgba(0,0,0,0.2) 85%)",
        }}
      />

      {/* Corner Aura Blooms */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isDark
            ? "radial-gradient(circle at 14% 16%, rgba(56, 189, 248, 0.22) 0%, transparent 46%), radial-gradient(circle at 88% 82%, rgba(99, 102, 241, 0.22) 0%, transparent 48%), radial-gradient(circle at 86% 14%, rgba(14, 165, 233, 0.14) 0%, transparent 38%)"
            : "radial-gradient(circle at 14% 16%, rgba(56, 189, 248, 0.16) 0%, transparent 48%), radial-gradient(circle at 88% 82%, rgba(99, 102, 241, 0.14) 0%, transparent 48%), radial-gradient(circle at 86% 14%, rgba(14, 165, 233, 0.12) 0%, transparent 38%)",
        }}
      />

      {/* Luminous Top & Bottom Edge Rim Lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px]"
        style={{
          background: isDark
            ? "linear-gradient(90deg, transparent, rgba(56, 189, 248, 0.85), rgba(165, 180, 252, 0.7), transparent)"
            : "linear-gradient(90deg, transparent, rgba(37, 99, 235, 0.55), rgba(56, 189, 248, 0.75), transparent)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-12 bottom-0 h-[1px]"
        style={{
          background: isDark
            ? "linear-gradient(90deg, transparent, rgba(99, 102, 241, 0.55), transparent)"
            : "linear-gradient(90deg, transparent, rgba(56, 189, 248, 0.45), transparent)",
        }}
      />
    </>
  );

  const navGlassStyle = isDark
    ? {
      background: "rgba(8, 19, 44, 0.84)",
      backdropFilter: "blur(22px) saturate(175%)",
      WebkitBackdropFilter: "blur(22px) saturate(175%)",
      border: "1px solid rgba(56, 189, 248, 0.24)",
      boxShadow:
        "0 14px 36px -8px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(186, 230, 253, 0.14)",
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
        <title>Rakha | Official Link Hub</title>
        <meta
          name="description"
          content="Official links hub for Muhammad Rakha Syamputra (IT Project Manager, Product Manager & Software Developer). Connect via Portfolio, LinkedIn, GitHub, Instagram, Gmail, and WhatsApp."
        />
        <link
          rel="canonical"
          href={isSubdomain ? "https://bio.mrakha.my.id/" : "https://mrakha.my.id/bio"}
        />
        <meta property="og:title" content="Official Links Hub | Muhammad Rakha Syamputra" />
        <meta
          property="og:description"
          content="IT Project Manager · Product Manager · Software Developer. Connect directly with Rakha."
        />
        <meta
          property="og:url"
          content={isSubdomain ? "https://bio.mrakha.my.id/" : "https://mrakha.my.id/bio"}
        />
        <meta property="og:image" content="https://mrakha.my.id/OG-Rakha.png" />
        <meta name="theme-color" content={isDark ? "#040d1e" : "#17adf2"} />
        <meta name="apple-mobile-web-app-title" content="Rakha | Portofolio" />
      </Helmet>

      <div
        className="min-h-screen relative text-foreground flex flex-col justify-between overflow-x-clip noise-overlay transition-colors duration-300"
        style={{
          backgroundColor: isDark ? "#040d1e" : "#17adf2",
        }}
      >
        <CursorSpotlight />

        {/* Vibrant Sky-Blue Halftone Dot-Matrix Background Elements */}
        <BioHalftoneBackground isDark={isDark} />

        {/* Fixed Floating White Navbar */}
        <motion.header
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed top-0 left-0 right-0 z-40 px-4 pt-3 sm:pt-4 pointer-events-none"
        >
          <div
            className="max-w-[528px] lg:max-w-[1008px] mx-auto pointer-events-auto flex items-center justify-between gap-2 px-3 py-2 rounded-full"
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
                className="hidden sm:flex w-8 h-8 rounded-full border border-slate-200 dark:border-sky-400/25 bg-slate-50 dark:bg-slate-950/60 hover:bg-slate-100 dark:hover:bg-slate-800 items-center justify-center text-slate-700 dark:text-slate-200 transition-colors shadow-sm"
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

        {/* Main Responsive Hub (1-Column Mobile, 2-Column Desktop) */}
        <main className="relative z-10 w-full max-w-[560px] lg:max-w-[1040px] mx-auto px-4 pt-[84px] pb-8 sm:pt-24 sm:pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
            {/* Left Column: Profile Flip Card */}
            <div className="lg:col-span-5 relative" style={{ perspective: 1400 }}>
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
                className="relative z-10 w-full h-[404px] sm:h-[520px] lg:h-[584px]"
              >
                {/* ═════ FRONT FACE: REALISTIC DIGITAL ID CARD ═════ */}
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
                  aria-label="Rakha ID card — click or swipe to flip to QR code"
                  className="absolute inset-0 h-full w-full rounded-[2rem] p-3.5 sm:p-6 cursor-pointer select-none overflow-hidden flex flex-col justify-between"
                  style={{
                    ...heroCardStyle,
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    pointerEvents: isFlipped ? "none" : "auto",
                  }}
                >
                  {renderCardGlowLayers()}

                  {/* Top Accent Strip + Recessed ID Lanyard Punch Slot */}
                  <div className="relative z-10 shrink-0">
                    <div
                      className="mx-auto mb-1.5 sm:mb-2.5 w-12 sm:w-14 h-1.5 sm:h-2 rounded-full border shadow-inner"
                      style={{
                        backgroundColor: isDark
                          ? "rgba(2, 6, 23, 0.72)"
                          : "rgba(226, 232, 240, 0.85)",
                        borderColor: isDark
                          ? "rgba(125, 211, 252, 0.22)"
                          : "rgba(203, 213, 225, 0.9)",
                      }}
                      aria-hidden="true"
                    />

                    {/* Top Meta Row: Status & Flip Hint */}
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full px-2 sm:px-2.5 py-0.5 sm:py-1 text-[9.5px] sm:text-[10px] font-bold border whitespace-nowrap"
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

                      <span className="inline-flex items-center gap-1.5 rounded-full px-2 sm:px-2.5 py-0.5 sm:py-1 text-[9.5px] sm:text-[10px] font-semibold bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-sky-300 border border-slate-200 dark:border-sky-400/20 hover:bg-slate-200/70 transition-colors whitespace-nowrap">
                        <RotateCw size={10} className="text-blue-600 dark:text-sky-400" />
                        <span>Tap / Swipe Flip</span>
                      </span>
                    </div>
                  </div>

                  {/* ID Card Identity Split: Portrait Frame + Credentials */}
                  <div className="relative z-10 my-auto flex flex-col gap-2.5 sm:gap-3.5 py-0 sm:py-1">
                    <div className="flex items-center gap-3 sm:gap-4 text-left">
                      {/* Rounded-Rectangle ID Portrait Frame */}
                      <div className="relative shrink-0">
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -inset-1.5 rounded-[1.25rem] blur-md opacity-75"
                          style={{
                            background: isDark
                              ? "linear-gradient(145deg, rgba(56, 189, 248, 0.55), rgba(99, 102, 241, 0.5))"
                              : "linear-gradient(145deg, rgba(37, 99, 235, 0.3), rgba(56, 189, 248, 0.35))",
                          }}
                        />
                        <div
                          className="relative w-[78px] h-[94px] sm:w-[96px] sm:h-[116px] rounded-2xl p-[2.5px] shadow-lg"
                          style={{
                            background:
                              "linear-gradient(145deg, #2563eb 0%, #38bdf8 52%, #6366f1 100%)",
                          }}
                        >
                          <div className="relative w-full h-full rounded-[13.5px] bg-slate-50 dark:bg-[#08152e] overflow-hidden flex items-start justify-center">
                            <div
                              className="pointer-events-none absolute inset-0"
                              style={{
                                background: isDark
                                  ? "radial-gradient(circle at 50% 30%, rgba(56, 189, 248, 0.28), rgba(6, 14, 34, 0.65) 78%)"
                                  : "radial-gradient(circle at 50% 25%, rgba(56, 189, 248, 0.16), transparent 70%)",
                              }}
                            />
                            <img
                              src="/Rakha-Formal-NoBg.webp"
                              alt={BIO_PROFILE.name}
                              className="relative z-10 w-full h-full object-cover object-top scale-[1.12] origin-top select-none"
                              draggable={false}
                            />
                          </div>
                        </div>

                        <motion.img
                          src="/Coura.webp"
                          alt="Coura 3D mascot"
                          animate={{ y: [0, -3, 0], rotate: [0, 4, -4, 0] }}
                          transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
                          className="w-10 h-10 sm:w-12 sm:h-12 object-contain absolute -bottom-2 -right-3 sm:-bottom-2.5 sm:-right-3.5 z-20 pointer-events-none select-none"
                          style={{
                            filter:
                              "drop-shadow(0 8px 12px rgba(15, 23, 42, 0.28)) drop-shadow(0 2px 5px rgba(37, 99, 235, 0.26))",
                          }}
                          draggable={false}
                        />
                      </div>

                      {/* Right Identity Details — edge-to-edge alignment */}
                      <div className="flex-1 min-w-0 w-full">
                        <div className="flex items-center justify-between gap-2 w-full">
                          <span className="text-[8.5px] sm:text-[9.5px] font-mono font-bold uppercase tracking-widest text-blue-600 dark:text-sky-400 whitespace-nowrap">
                            ID · MR-2026
                          </span>
                          <span className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-md text-[8px] sm:text-[8.5px] font-mono font-bold uppercase tracking-wider bg-blue-50 dark:bg-sky-500/15 text-blue-700 dark:text-sky-300 border border-blue-200/70 dark:border-sky-400/25 shrink-0">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-sky-400" />
                            VERIFIED
                          </span>
                        </div>

                        <h1 className="mt-1 sm:mt-1.5 font-heading font-extrabold text-[15px] sm:text-[18px] leading-tight tracking-tight text-slate-900 dark:text-white flex items-center justify-between gap-1.5 w-full">
                          <span className="truncate">{BIO_PROFILE.displayName}</span>
                          <CheckCircle2
                            size={15}
                            className="sm:w-4 sm:h-4 text-blue-600 dark:text-sky-400 shrink-0 fill-blue-500/15"
                            aria-label="Verified"
                          />
                        </h1>

                        <div className="mt-1.5 sm:mt-2 w-full flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 min-w-0">
                            <Briefcase size={11} className="text-blue-600 dark:text-sky-400 shrink-0" />
                            <span className="inline-flex items-center h-[22px] sm:h-6 rounded-lg px-2 sm:px-2.5 text-[10.5px] sm:text-xs font-semibold bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-sky-400/20 text-blue-700 dark:text-sky-300 whitespace-nowrap overflow-hidden min-w-0">
                              <TypingRole roles={BIO_PROFILE.roles} />
                            </span>
                          </span>
                          <span className="text-[8.5px] sm:text-[9.5px] font-mono font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 shrink-0">
                            ROLE
                          </span>
                        </div>

                        <div className="mt-1 sm:mt-1.5 w-full flex items-center justify-between gap-2 text-[10.5px] sm:text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          <span className="inline-flex items-center gap-1.5 min-w-0">
                            <MapPin size={11} className="text-blue-600 dark:text-sky-400 shrink-0" />
                            <span className="truncate">{BIO_PROFILE.location}</span>
                          </span>
                          <span className="text-[8.5px] sm:text-[9.5px] font-mono font-semibold text-slate-400 dark:text-slate-500 shrink-0">
                            IDN
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* ID Card Credentials Strip */}
                    <div className="grid grid-cols-3 gap-2">
                      {BIO_PROFILE.stats.map((stat) => (
                        <div
                          key={stat.label}
                          className="rounded-xl px-2 py-1.5 sm:px-2.5 sm:py-2 text-center border bg-slate-50/85 dark:bg-slate-950/60 border-slate-200/80 dark:border-sky-400/20 dark:shadow-[inset_0_1px_0_rgba(125,211,252,0.08)]"
                        >
                          <div className="flex items-center justify-center gap-1">
                            <span
                              className="w-1.5 h-1.5 rounded-full shrink-0"
                              style={{
                                backgroundColor: stat.dotHex,
                                boxShadow: isDark ? `0 0 8px ${stat.dotHex}` : undefined,
                              }}
                            />
                            <span className="font-heading font-extrabold text-[13px] sm:text-sm text-slate-900 dark:text-white leading-none">
                              {stat.value}
                            </span>
                          </div>
                          <span className="block text-[8.5px] sm:text-[9.5px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-1 leading-none">
                            {stat.label}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Symmetrical Action CTAs */}
                    <div
                      className="w-full space-y-1.5 sm:space-y-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <a
                        href={BIO_PROFILE.portfolioUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackBioClick("Hero: Explore Portfolio", BIO_PROFILE.portfolioUrl)}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 sm:py-2.5 rounded-full text-[11.5px] sm:text-xs font-bold text-white hover:brightness-110 active:scale-95 transition-all"
                        style={{
                          background:
                            "linear-gradient(135deg, #1d4ed8 0%, #2563eb 52%, #0ea5e9 100%)",
                          boxShadow: isDark
                            ? "0 10px 26px -6px rgba(14, 165, 233, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.25)"
                            : "0 10px 24px -6px rgba(37, 99, 235, 0.48), inset 0 1px 0 rgba(255, 255, 255, 0.3)",
                        }}
                      >
                        <span>Explore Portfolio</span>
                        <ExternalLink size={12} />
                      </a>

                      <div className="grid grid-cols-2 gap-2">
                        <a
                          href={cvLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => trackBioClick("Hero: View Resume", cvLink)}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-bold text-slate-800 dark:text-white bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-sky-400/25 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-all active:scale-95 whitespace-nowrap"
                        >
                          <FileText size={13} className="text-blue-600 dark:text-sky-400 shrink-0" />
                          <span>View Resume</span>
                        </a>

                        <button
                          type="button"
                          onClick={handleSaveContact}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-bold text-slate-800 dark:text-white bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-sky-400/25 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-all active:scale-95 whitespace-nowrap"
                        >
                          <UserPlus size={13} className="text-blue-600 dark:text-sky-400 shrink-0" />
                          <span>Save Contact</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Coura Companion (Stop Propagation so poking Coura works) */}
                  <div className="relative z-10 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <CouraCompanion
                      mood={activeMood}
                      isDark={isDark}
                      onPoke={handlePokeCoura}
                      pokeCount={pokeCount}
                    />
                  </div>
                </section>

                {/* ═════ BACK FACE: MULTI-QR ID PASS ═════ */}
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
                  aria-label={`${activeQr.label} QR Code — click to flip back to ID card`}
                  className="absolute inset-0 h-full w-full rounded-[2rem] p-3.5 sm:p-6 cursor-pointer select-none flex flex-col justify-between overflow-hidden"
                  style={{
                    ...heroCardStyle,
                    transform: "rotateY(180deg)",
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    pointerEvents: isFlipped ? "auto" : "none",
                  }}
                >
                  {renderCardGlowLayers()}

                  {/* Top Lanyard Punch Slot + Meta Row */}
                  <div className="relative z-10 shrink-0">
                    <div
                      className="mx-auto mb-1.5 sm:mb-2.5 w-12 sm:w-14 h-1.5 sm:h-2 rounded-full border shadow-inner"
                      style={{
                        backgroundColor: isDark
                          ? "rgba(2, 6, 23, 0.72)"
                          : "rgba(226, 232, 240, 0.85)",
                        borderColor: isDark
                          ? "rgba(125, 211, 252, 0.22)"
                          : "rgba(203, 213, 225, 0.9)",
                      }}
                      aria-hidden="true"
                    />

                    {/* Top Header Row */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-[9.5px] sm:text-[10px] font-mono font-bold bg-slate-100 dark:bg-slate-800/80 text-blue-700 dark:text-sky-300 border border-slate-200 dark:border-sky-400/20 truncate max-w-[190px]">
                        {activeQr.handle}
                      </span>

                      <span className="inline-flex items-center gap-1.5 rounded-full px-2 sm:px-2.5 py-0.5 sm:py-1 text-[9.5px] sm:text-[10px] font-semibold bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-sky-300 border border-slate-200 dark:border-sky-400/20 hover:bg-slate-200/70 transition-colors shrink-0">
                        <RotateCw size={10} />
                        <span>Flip Back</span>
                      </span>
                    </div>
                  </div>

                    {/* Multi-QR Switcher Pills */}
                    <div
                      className="relative z-10 mx-auto mt-1 sm:mt-2 p-1 rounded-full bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-sky-400/20 inline-flex items-center gap-1 shrink-0"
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
                            className={`px-2.5 sm:px-3 py-1 rounded-full text-[9.5px] sm:text-[10px] font-bold transition-all ${active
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
                    <div className="relative z-10 flex flex-col items-center justify-center text-center my-auto py-1">
                      <div className="relative">
                        <img
                          src="/Coura - Peak.webp"
                          alt="Coura peeking at QR"
                          className="w-10 sm:w-12 h-auto absolute -top-5 -right-4 sm:-top-7 sm:-right-6 drop-shadow-md pointer-events-none select-none"
                          draggable={false}
                        />
                        <div className="p-2.5 sm:p-3 rounded-2xl bg-white border border-slate-200 dark:border-sky-300/40 dark:ring-4 dark:ring-sky-400/15 shadow-lg dark:shadow-[0_0_32px_rgba(56,189,248,0.22)]">
                          <QRCodeSVG
                            value={activeQr.url}
                            size={156}
                            className="w-[126px] h-[126px] sm:w-[156px] sm:h-[156px]"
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

                      <h3 className="mt-2 sm:mt-3 font-heading font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                        {activeQr.title}
                      </h3>
                      <p className="text-[10.5px] sm:text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Scan QR code or tap card to flip back
                      </p>
                    </div>

                    {/* Bottom Share Actions */}
                    <div
                      className="relative z-10 grid grid-cols-2 gap-2 sm:gap-2.5 pt-0.5 sm:pt-1 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={handleCopyQrUrl}
                        className="flex items-center justify-center gap-1.5 sm:gap-2 rounded-xl py-2 sm:py-2.5 px-3 text-[11px] sm:text-xs font-bold border border-slate-200 dark:border-sky-400/25 bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200/70 dark:hover:bg-slate-800 text-slate-800 dark:text-white transition-all active:scale-95"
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
                        className="flex items-center justify-center gap-1.5 sm:gap-2 rounded-xl py-2 sm:py-2.5 px-3 text-[11px] sm:text-xs font-bold text-white shadow-md shadow-blue-500/25 transition-all hover:opacity-95 active:scale-95"
                        style={{ background: activeQr.accent }}
                      >
                        <Share2 size={14} />
                        <span>Share {activeQr.label}</span>
                      </button>
                    </div>
                  </section>
                </motion.div>
            </div>

            {/* Right Column: Bio Links Section */}
            <div className="lg:col-span-7">
              <BioSectionHeader
                icon={Link2}
                title="Bio Links"
                badge="Tap / Swipe to Open"
                badgeIcon={MousePointerClick}
                isDark={isDark}
              />

              {/* Link Hub Section — Frosted Glass Bento Cards */}
              <section className="space-y-3 sm:space-y-3.5" aria-label="Official Links">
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
            </div>
          </div>

          {/* Full-Width Swipeable Featured Projects & Awards Highlight Carousel */}
          <div className="mt-6">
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
                  src="/Coura - Yawn.webp"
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
              <div className="flex flex-wrap items-center justify-center gap-1.5">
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
