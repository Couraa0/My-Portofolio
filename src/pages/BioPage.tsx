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
import { STUDIO_ACCENTS, useStudioAccent } from "@/lib/studioAccent";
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
}: BioSectionHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-2 pb-2.5 sm:pb-3 mb-2.5 sm:mb-3 border-b border-border shrink-0">
      <div className="flex items-center gap-2 min-w-0">
        <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-[9px] sm:rounded-[10px] bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)] flex items-center justify-center shrink-0 shadow-2xs">
          <Icon size={12} strokeWidth={2.3} />
        </div>

        <h2 className="font-heading font-extrabold text-xs sm:text-[14px] tracking-tight text-foreground truncate m-0">
          {title}
        </h2>
      </div>

      <span className="inline-flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-[10.5px] font-semibold px-2 sm:px-2.5 py-0.5 rounded-full bg-secondary border border-border text-muted-foreground shrink-0 whitespace-nowrap">
        {BadgeIcon && <BadgeIcon size={10.5} className="shrink-0" style={{ color: "var(--p-accent)" }} />}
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
  const { accent, setAccent } = useStudioAccent();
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
        background: "#16171d",
        border: "1px solid #272932",
        boxShadow:
          "0 14px 36px -14px rgba(0, 0, 0, 0.65), 0 2px 8px rgba(0, 0, 0, 0.35)",
      }
    : {
        background: "#ffffff",
        border: "1px solid #ebecef",
        boxShadow:
          "0 2px 10px rgba(15, 23, 42, 0.025), 0 16px 38px -16px rgba(15, 23, 42, 0.065)",
      };

  const renderCardGlowLayers = () => (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      style={{
        background:
          "radial-gradient(circle at 12% 14%, var(--p-accent-tint) 0%, transparent 44%)",
      }}
    />
  );

  const navGlassStyle = isDark
    ? {
        background: "#16171d",
        border: "1px solid #272932",
        boxShadow: "0 12px 30px -10px rgba(0, 0, 0, 0.65)",
      }
    : {
        background: "#ffffff",
        border: "1px solid #ebecef",
        boxShadow:
          "0 2px 8px rgba(15, 23, 42, 0.035), 0 10px 26px -12px rgba(15, 23, 42, 0.07)",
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
        <meta name="theme-color" content={isDark ? "#0e0f13" : "#f4f5f7"} />
        <meta name="apple-mobile-web-app-title" content="Rakha | Portofolio" />
      </Helmet>

      <div className="min-h-screen relative bg-background text-foreground flex flex-col justify-between overflow-x-clip transition-colors duration-300">
        <CursorSpotlight />

        {/* Vibrant Sky-Blue Halftone Dot-Matrix Background Elements */}
        <BioHalftoneBackground isDark={isDark} />

        {/* Fixed Floating Studio Navbar */}
        <motion.header
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed top-0 left-0 right-0 z-40 px-3.5 sm:px-4 pt-2.5 sm:pt-3.5 pointer-events-none"
        >
          <div
            className="max-w-[560px] lg:max-w-6xl mx-auto pointer-events-auto flex items-center justify-between gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full"
            style={navGlassStyle}
          >
            <div className="flex items-center gap-1.5 sm:gap-2 pl-1">
              {!isSubdomain ? (
                <Link
                  to="/"
                  className="inline-flex items-center gap-1 sm:gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
                  title="Back to Portfolio"
                >
                  <ArrowLeft size={13} />
                  <span className="font-heading font-extrabold text-sm sm:text-[15px] text-foreground">
                    Rakha<span style={{ color: "var(--p-accent)" }}>.</span>
                  </span>
                </Link>
              ) : (
                <a
                  href={BIO_PROFILE.portfolioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-heading font-extrabold text-sm sm:text-[15px] text-foreground"
                >
                  Rakha<span style={{ color: "var(--p-accent)" }}>.</span>
                </a>
              )}
              <span className="hidden sm:inline-flex text-[10px] font-mono font-semibold px-2.5 py-0.5 rounded-full studio-badge-accent">
                {BIO_PROFILE.domain}
              </span>
            </div>

            <div className="flex items-center gap-1 sm:gap-1.5">
              {/* Compact 3-Dot Studio Accent Switcher */}
              <div
                className="flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2 h-7 sm:h-8 rounded-full bg-secondary border border-border shrink-0"
                role="group"
                aria-label="Studio accent color"
              >
                {STUDIO_ACCENTS.map((item) => {
                  const active = accent === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setAccent(item.id)}
                      title={item.label}
                      aria-label={`Accent ${item.label}`}
                      aria-pressed={active}
                      className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full transition-transform cursor-pointer ${
                        active
                          ? "scale-110 ring-2 ring-foreground/80 ring-offset-1 ring-offset-card"
                          : "opacity-65 hover:opacity-100 hover:scale-105"
                      }`}
                      style={{ backgroundColor: item.swatch }}
                    />
                  );
                })}
              </div>

              <BioMusicPill />

              <button
                type="button"
                onClick={() => handleCopyBioUrl()}
                aria-label="Copy Bio Link"
                title="Copy bio.mrakha.my.id"
                className="hidden sm:flex w-8 h-8 rounded-full border border-border bg-secondary hover:bg-muted items-center justify-center text-foreground transition-colors cursor-pointer"
              >
                {copiedUrl ? (
                  <Check size={13.5} className="text-emerald-500" />
                ) : (
                  <Copy size={13.5} />
                )}
              </button>

              <button
                type="button"
                onClick={() => setQrOpen(true)}
                aria-label="Show QR Code"
                title="QR Code & Share"
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-border bg-secondary hover:bg-muted flex items-center justify-center text-foreground transition-colors cursor-pointer"
              >
                <QrCode size={13} />
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle Light or Dark theme"
                title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-border bg-secondary hover:bg-muted flex items-center justify-center text-foreground transition-colors cursor-pointer"
              >
                {isDark ? <Sun size={13} /> : <Moon size={13} />}
              </button>
            </div>
          </div>
        </motion.header>

        {/* Main Responsive Hub (Compact Mobile, Symmetrical 2-Column Desktop) */}
        <main className="relative z-10 w-full max-w-[560px] lg:max-w-6xl mx-auto px-3.5 sm:px-4 pt-[60px] pb-6 sm:pt-24 sm:pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-5 items-stretch">
            {/* Left Column: Profile Flip Card (Stretches to Match Right Bento Card Height on Desktop) */}
            <div className="lg:col-span-5 relative flex" style={{ perspective: 1400 }}>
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
                className="relative z-10 w-full grid min-h-[364px] sm:min-h-[500px] lg:h-full"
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
                  className="col-start-1 row-start-1 h-full w-full rounded-[20px] sm:rounded-[26px] p-3.5 sm:p-5 cursor-pointer select-none overflow-hidden flex flex-col justify-between gap-2.5 sm:gap-3"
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

                      <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 sm:py-1 text-[9.5px] sm:text-[10px] font-semibold bg-secondary text-foreground border border-border hover:bg-muted transition-colors whitespace-nowrap">
                        <RotateCw size={10} style={{ color: "var(--p-accent)" }} />
                        <span>Tap / Swipe Flip</span>
                      </span>
                    </div>
                  </div>

                  {/* ID Card Identity Split: Portrait Frame + Credentials */}
                  <div className="relative z-10 my-auto flex flex-col gap-2 sm:gap-3.5 py-0 sm:py-1">
                    <div className="flex items-center gap-2.5 sm:gap-4 text-left">
                      {/* Rounded-Rectangle ID Portrait Frame */}
                      <div className="relative shrink-0">
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -inset-1.5 rounded-[1.25rem] blur-md opacity-70"
                          style={{ background: "var(--p-accent-tint)" }}
                        />
                        <div
                          className="relative w-[68px] h-[84px] sm:w-[96px] sm:h-[116px] rounded-xl sm:rounded-2xl p-[2px] shadow-md"
                          style={{ background: "var(--p-accent-gradient)" }}
                        >
                          <div className="relative w-full h-full rounded-[10px] sm:rounded-[14px] bg-secondary overflow-hidden flex items-start justify-center">
                            <div
                              className="pointer-events-none absolute inset-0"
                              style={{
                                background:
                                  "radial-gradient(circle at 50% 25%, var(--p-accent-tint), transparent 72%)",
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
                          className="w-8 h-8 sm:w-11 sm:h-11 object-contain absolute -bottom-1.5 -right-2 sm:-bottom-2 sm:-right-3 z-20 pointer-events-none select-none drop-shadow-md"
                          draggable={false}
                        />
                      </div>

                      {/* Right Identity Details — edge-to-edge alignment */}
                      <div className="flex-1 min-w-0 w-full">
                        <div className="flex items-center justify-between gap-2 w-full">
                          <span
                            className="text-[9px] sm:text-[9.5px] font-mono font-bold tracking-wider whitespace-nowrap"
                            style={{ color: "var(--p-accent)" }}
                          >
                            ID · MR-2026
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[8.5px] font-bold studio-badge-accent shrink-0">
                            <span
                              className="w-1.5 h-1.5 rounded-full"
                              style={{ backgroundColor: "var(--p-accent)" }}
                            />
                            <span>Verified</span>
                          </span>
                        </div>

                        <h1 className="mt-1 sm:mt-1.5 font-heading font-extrabold text-[15px] sm:text-[17px] leading-tight tracking-tight text-foreground flex items-center justify-between gap-1.5 w-full m-0">
                          <span className="truncate">{BIO_PROFILE.displayName}</span>
                          <CheckCircle2
                            size={15}
                            className="sm:w-4 sm:h-4 shrink-0"
                            style={{ color: "var(--p-accent)" }}
                            aria-label="Verified"
                          />
                        </h1>

                        <div className="mt-1.5 sm:mt-2 w-full flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 min-w-0">
                            <Briefcase
                              size={11}
                              style={{ color: "var(--p-accent)" }}
                              className="shrink-0"
                            />
                            <span className="inline-flex items-center h-[22px] sm:h-6 rounded-lg px-2 sm:px-2.5 text-[10.5px] sm:text-xs font-semibold bg-secondary border border-border text-foreground whitespace-nowrap overflow-hidden min-w-0">
                              <TypingRole roles={BIO_PROFILE.roles} />
                            </span>
                          </span>
                          <span className="text-[8.5px] sm:text-[9px] font-mono font-semibold text-muted-foreground shrink-0">
                            ROLE
                          </span>
                        </div>

                        <div className="mt-1 sm:mt-1.5 w-full flex items-center justify-between gap-2 text-[10.5px] sm:text-[11px] font-medium text-muted-foreground">
                          <span className="inline-flex items-center gap-1.5 min-w-0">
                            <MapPin
                              size={11}
                              style={{ color: "var(--p-accent)" }}
                              className="shrink-0"
                            />
                            <span className="truncate">{BIO_PROFILE.location}</span>
                          </span>
                          <span className="text-[8.5px] sm:text-[9px] font-mono font-semibold text-muted-foreground shrink-0">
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
                          className="studio-subcard rounded-[14px] px-2 py-1.5 sm:px-2.5 sm:py-2 text-center"
                        >
                          <div className="flex items-center justify-center gap-1">
                            <span
                              className="w-1.5 h-1.5 rounded-full shrink-0"
                              style={{ backgroundColor: stat.dotHex }}
                            />
                            <span className="font-heading font-extrabold text-[13px] sm:text-sm text-foreground leading-none">
                              {stat.value}
                            </span>
                          </div>
                          <span className="block text-[9px] sm:text-[9.5px] font-semibold text-muted-foreground mt-1 leading-none">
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
                        className="w-full studio-btn-obsidian px-4 py-2 sm:py-2.5 text-[11.5px] sm:text-xs"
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
                          className="studio-btn-secondary px-3 py-1.5 sm:py-2 text-[11px] sm:text-xs whitespace-nowrap"
                        >
                          <FileText
                            size={13}
                            style={{ color: "var(--p-accent)" }}
                            className="shrink-0"
                          />
                          <span>View Resume</span>
                        </a>

                        <button
                          type="button"
                          onClick={handleSaveContact}
                          className="studio-btn-secondary px-3 py-1.5 sm:py-2 text-[11px] sm:text-xs whitespace-nowrap cursor-pointer"
                        >
                          <UserPlus
                            size={13}
                            style={{ color: "var(--p-accent)" }}
                            className="shrink-0"
                          />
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
                  className="col-start-1 row-start-1 h-full w-full rounded-[20px] sm:rounded-[26px] p-3.5 sm:p-5 cursor-pointer select-none flex flex-col justify-between gap-2.5 sm:gap-3 overflow-hidden"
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
                      <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-[9.5px] sm:text-[10px] font-mono font-bold studio-badge-accent truncate max-w-[190px]">
                        {activeQr.handle}
                      </span>

                      <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 sm:py-1 text-[9.5px] sm:text-[10px] font-semibold bg-secondary text-foreground border border-border hover:bg-muted transition-colors shrink-0">
                        <RotateCw size={10} />
                        <span>Flip Back</span>
                      </span>
                    </div>
                  </div>

                  {/* Multi-QR Switcher Pills */}
                  <div
                    className="relative z-10 mx-auto mt-1 p-1 rounded-full bg-secondary border border-border inline-flex items-center gap-1 shrink-0"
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
                          className={`px-2.5 sm:px-3 py-1 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                            active
                              ? "bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)] shadow-2xs"
                              : "text-muted-foreground hover:text-foreground"
                          }`}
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
                      <div className="p-2 sm:p-3 rounded-2xl bg-white border border-[#ebecef] shadow-sm">
                        <QRCodeSVG
                          value={activeQr.url}
                          size={156}
                          className="w-[114px] h-[114px] sm:w-[156px] sm:h-[156px]"
                          bgColor="#ffffff"
                          fgColor="#141417"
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

                    <h3 className="mt-2 sm:mt-3 font-heading font-extrabold text-sm sm:text-base text-foreground m-0">
                      {activeQr.title}
                    </h3>
                    <p className="text-[10.5px] sm:text-[11px] text-muted-foreground mt-0.5 m-0">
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
                      className="studio-btn-secondary py-2 sm:py-2.5 px-3 text-[11px] sm:text-xs cursor-pointer"
                    >
                      {copiedQr ? (
                        <Check size={14} className="text-emerald-500" />
                      ) : (
                        <Copy size={14} />
                      )}
                      <span>{copiedQr ? "Copied!" : `Copy ${activeQr.label}`}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleShareQr}
                      className="studio-btn-accent py-2 sm:py-2.5 px-3 text-[11px] sm:text-xs cursor-pointer"
                    >
                      <Share2 size={14} />
                      <span>Share {activeQr.label}</span>
                    </button>
                  </div>
                  </section>
                </motion.div>
            </div>

            {/* Right Column: Symmetrical Enclosed Bio Links Bento Card */}
            <div
              className="lg:col-span-7 rounded-[20px] sm:rounded-[26px] p-3.5 sm:p-5 flex flex-col justify-between h-full"
              style={heroCardStyle}
            >
              <BioSectionHeader
                icon={Link2}
                title="Official Bio Links"
                badge="Tap to Open"
                badgeIcon={MousePointerClick}
                isDark={isDark}
              />

              {/* Link Hub Section — Nested Bento Cards */}
              <section
                className="flex-1 flex flex-col justify-between gap-2.5 sm:gap-3"
                aria-label="Official Links"
              >
                {/* 1. Featured Spotlight Browser Card: Portfolio */}
                <FeaturedPortfolioCard
                  item={BIO_LINKS.portfolio}
                  isDark={isDark}
                  onHover={setHoveredLink}
                  visited={visitedIds.has("portfolio")}
                  onVisit={markVisited}
                />

                {/* 2. Compact 2x2 Bento Grid (Mobile & Desktop): LinkedIn, GitHub, Instagram, WhatsApp & Gmail */}
                <div className="grid grid-cols-2 gap-2 sm:gap-3">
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

                  {/* 3. Full-Width Card: Gmail with Copy Action */}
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
          <div className="mt-3.5 sm:mt-5">
            <FeaturedHighlightStrip
              isDark={isDark}
              onTrackClick={(title, url) => trackBioClick(title, url)}
            />
          </div>

          {/* Upgraded Modern Footer Card */}
          <footer
            className="mt-3.5 sm:mt-5 rounded-[20px] sm:rounded-[24px] p-3.5 sm:p-5 relative overflow-hidden"
            style={heroCardStyle}
          >
            <div
              className="absolute top-0 left-12 right-12 h-[2px] rounded-b-full opacity-80"
              style={{
                background: "var(--p-accent-gradient)",
              }}
            />

            <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-3.5">
              {/* Brand & Mascot */}
              <div className="flex items-center gap-2.5 sm:gap-3">
                <img
                  src="/Coura - Yawn.webp"
                  alt="Coura mascot resting"
                  className="w-8 sm:w-10 h-auto opacity-95 hover:scale-110 transition-transform duration-300 select-none drop-shadow-sm"
                  draggable={false}
                />
                <div className="text-left">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <span className="font-heading font-extrabold text-sm sm:text-[15px] text-gradient">
                      {BIO_PROFILE.shortName}
                    </span>
                    <span className="text-[9.5px] sm:text-[10px] font-mono px-2 py-0.5 rounded-full bg-secondary text-muted-foreground border border-border">
                      {BIO_PROFILE.domain}
                    </span>
                  </div>
                  <p className="text-[10.5px] sm:text-[11px] text-muted-foreground mt-0.5 m-0">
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
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-border bg-secondary hover:bg-[var(--p-obsidian)] hover:text-[var(--p-obsidian-on)] hover:border-transparent flex items-center justify-center text-muted-foreground transition-all"
                    >
                      <Icon size={12.5} />
                    </a>
                  );
                })}

                <button
                  type="button"
                  onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                  aria-label="Back to top"
                  title="Back to top"
                  className="ml-0.5 sm:ml-1 studio-btn-obsidian h-7 sm:h-8 px-2.5 sm:px-3 text-[10px] sm:text-[10.5px] cursor-pointer"
                >
                  <ArrowUp size={11.5} />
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
