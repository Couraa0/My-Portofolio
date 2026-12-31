import React, { useEffect, useRef, useState } from "react";
import { motion, type Variants } from "framer-motion";
import { Link } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  RotateCw,
  Share2,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { BIO_LINKS, BIO_PROFILE } from "@/data/bioLinks";
import { downloadRakhaVCard } from "@/lib/vcard";
import { trackEvent } from "@/lib/ga";

type HomeQrTargetKey = "linkedin" | "github" | "instagram" | "bio";

const HOME_QR_TARGETS: Record<
  HomeQrTargetKey,
  {
    label: string;
    handle: string;
    titleEn: string;
    titleId: string;
    url: string;
  }
> = {
  linkedin: {
    label: "LinkedIn",
    handle: "linkedin.com/in/rakha05",
    titleEn: "Connect on LinkedIn",
    titleId: "Terhubung di LinkedIn",
    url: BIO_LINKS.linkedin.url,
  },
  github: {
    label: "GitHub",
    handle: "github.com/Couraa0",
    titleEn: "Explore GitHub Repos",
    titleId: "Eksplorasi Repo GitHub",
    url: BIO_LINKS.github.url,
  },
  instagram: {
    label: "Instagram",
    handle: "instagram.com/couraa0",
    titleEn: "Follow on Instagram",
    titleId: "Ikuti di Instagram",
    url: BIO_LINKS.instagram.url,
  },
  bio: {
    label: "Bio Hub",
    handle: "bio.mrakha.my.id",
    titleEn: "Official Link Hub",
    titleId: "Pusat Tautan Resmi",
    url: BIO_PROFILE.bioUrl,
  },
};

const typingRoles = [
  "IT Project Manager",
  "Product Manager",
  "Software Developer",
  "Fullstack Developer",
];

const containerVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] as const },
  },
};

function TypingRoles({ roles }: { roles: string[] }) {
  const [roleIndex, setRoleIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentRole = roles[roleIndex];
    let timeout: ReturnType<typeof setTimeout>;
    if (!isDeleting && charIndex < currentRole.length) {
      timeout = setTimeout(() => setCharIndex(charIndex + 1), 70);
    } else if (!isDeleting && charIndex === currentRole.length) {
      timeout = setTimeout(() => setIsDeleting(true), 2200);
    } else if (isDeleting && charIndex > 0) {
      timeout = setTimeout(() => setCharIndex(charIndex - 1), 35);
    } else if (isDeleting && charIndex === 0) {
      setIsDeleting(false);
      setRoleIndex((roleIndex + 1) % roles.length);
    }
    return () => clearTimeout(timeout);
  }, [charIndex, isDeleting, roleIndex, roles]);

  return (
    <>
      {roles[roleIndex].substring(0, charIndex)}
      <span
        className="inline-block w-[2px] h-[13px] bg-current ml-0.5 align-middle"
        style={{ animation: "blink 1s step-end infinite" }}
      />
    </>
  );
}

export interface HeroProfileFlipCardProps {
  cvLink: string;
}

export const HeroProfileFlipCard: React.FC<HeroProfileFlipCardProps> = ({ cvLink }) => {
  const { t, i18n } = useTranslation();
  const isID = i18n.language?.startsWith("id");

  const [isFlipped, setIsFlipped] = useState(false);
  const [panTilt, setPanTilt] = useState(0);
  const [qrTarget, setQrTarget] = useState<HomeQrTargetKey>("linkedin");
  const [copiedQr, setCopiedQr] = useState(false);

  const swipedRef = useRef(false);
  const lastFlipAtRef = useRef(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const activeQr = HOME_QR_TARGETS[qrTarget];

  const heroSnapshots = [
    {
      label: t("GPA") || "GPA",
      value: "3.97",
      meta: isID ? "Sistem Informasi" : "Info Systems",
      status: isID ? "Aktif" : "Active",
      isHighlight: true,
    },
    {
      label: t("Projects") || "Projects",
      value: "20+",
      meta: "Web, AI & Systems",
      status: "Shipped",
      isHighlight: false,
    },
    {
      label: t("Yrs Exp") || "Yrs Exp",
      value: "3+",
      meta: "Metland · Citiasia",
      status: "PM & Dev",
      isHighlight: false,
    },
  ];

  const triggerFlip = (nextState?: boolean) => {
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (now - lastFlipAtRef.current < 240) return;
    lastFlipAtRef.current = now;
    setIsFlipped((prev) => {
      const target = typeof nextState === "boolean" ? nextState : !prev;
      trackEvent("hero_card_flip", "Home Hero", target ? "back_qr" : "front_identity");
      return target;
    });
  };

  const markSwipeGesture = () => {
    swipedRef.current = true;
    setTimeout(() => {
      swipedRef.current = false;
    }, 180);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;
    const touch = e.changedTouches[0];
    if (!touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;

    if (Math.abs(dx) >= 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      setPanTilt(0);
      markSwipeGesture();
      triggerFlip();
    }
  };

  const handleCopyQrUrl = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    try {
      await navigator.clipboard.writeText(activeQr.url);
      setCopiedQr(true);
      toast.success(
        isID
          ? `Tautan ${activeQr.label} berhasil disalin!`
          : `${activeQr.label} URL copied to clipboard!`
      );
      trackEvent("hero_qr_copy", "Home Hero", activeQr.label);
      setTimeout(() => setCopiedQr(false), 2000);
    } catch {
      toast.error(isID ? "Gagal menyalin tautan." : "Failed to copy URL.");
    }
  };

  const handleShareQr = async (e: React.MouseEvent) => {
    e.stopPropagation();
    trackEvent("hero_qr_share", "Home Hero", activeQr.label);
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `${BIO_PROFILE.name} — ${activeQr.label}`,
          text: `Connect with Muhammad Rakha Syamputra (${activeQr.label})`,
          url: activeQr.url,
        });
      } catch {
        // User dismissed native share sheet
      }
    } else {
      handleCopyQrUrl();
    }
  };

  const handleSaveVCard = (e: React.MouseEvent) => {
    e.stopPropagation();
    downloadRakhaVCard();
    toast.success(
      isID
        ? "Kartu kontak (.vcf) berhasil diunduh!"
        : "Contact card (.vcf) downloaded!"
    );
    trackEvent("hero_vcard_download", "Home Hero", "Muhammad_Rakha_Syamputra.vcf");
  };

  return (
    <div
      className="lg:col-span-6 relative flex h-full"
      style={{ perspective: 1400 }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <motion.div
        animate={{ rotateY: (isFlipped ? 180 : 0) + panTilt }}
        transition={
          panTilt !== 0
            ? { duration: 0.05 }
            : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
        }
        onPan={(_e, info) => {
          if (Math.abs(info.offset.x) > 8) {
            const clamped = Math.max(-26, Math.min(26, info.offset.x * 0.22));
            setPanTilt(clamped);
          }
        }}
        onPanEnd={(_e, info) => {
          setPanTilt(0);
          if (Math.abs(info.offset.x) >= 44 || Math.abs(info.velocity.x) >= 340) {
            markSwipeGesture();
            triggerFlip();
          }
        }}
        style={{
          transformStyle: "preserve-3d",
          WebkitTransformStyle: "preserve-3d",
          touchAction: "pan-y",
        }}
        className="relative z-10 w-full grid h-full"
      >
        {/* ═══════════════ FRONT FACE: MUHAMMAD RAKHA SYAMPUTRA IDENTITY CARD ═══════════════ */}
        <motion.section
          variants={containerVariants}
          initial="hidden"
          animate="show"
          onClick={() => {
            if (swipedRef.current) return;
            triggerFlip(true);
          }}
          role="button"
          tabIndex={isFlipped ? -1 : 0}
          aria-hidden={isFlipped}
          onKeyDown={(e) => {
            if (e.target !== e.currentTarget) return;
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              triggerFlip(true);
            }
          }}
          aria-label={
            isID
              ? "Kartu profil Muhammad Rakha Syamputra — tap atau geser untuk melihat QR Code"
              : "Muhammad Rakha Syamputra profile card — tap or swipe to flip to QR pass"
          }
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            transform: "rotateY(0deg) translateZ(1px)",
            pointerEvents: isFlipped ? "none" : "auto",
          }}
          className="col-start-1 row-start-1 h-full w-full studio-bento-card p-4 sm:p-6 lg:p-7 flex flex-col justify-between gap-3.5 sm:gap-5 text-left relative overflow-hidden cursor-pointer select-none"
        >
          {/* Subtle Top-Left Ambient Accent Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 12% 12%, var(--p-accent-tint) 0%, transparent 44%)",
            }}
          />

          <div className="relative z-10 space-y-2.5 sm:space-y-4">
            {/* Recessed ID Lanyard Slot (Matches Bio Hub Flip Card Aesthetic) */}
            <div
              aria-hidden="true"
              className="mx-auto -mt-0.5 mb-1 w-11 sm:w-14 h-1.5 rounded-full bg-secondary border border-border/90 shadow-inner"
            />

            {/* Top Eyebrow: Typing Role Pill + Interactive Tap/Swipe Flip Hint + Coura Mascot */}
            <motion.div
              variants={fadeUpVariants}
              className="flex items-center justify-between gap-2"
            >
              <div className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full px-2.5 sm:px-3 py-0.5 sm:py-1 text-[11px] sm:text-xs font-semibold bg-secondary border border-border text-foreground min-w-0">
                <span
                  className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full shrink-0"
                  style={{ backgroundColor: "var(--p-accent)" }}
                />
                <span className="min-w-[122px] sm:min-w-[140px] text-left text-[10.5px] sm:text-[11.5px] font-semibold truncate">
                  <TypingRoles roles={typingRoles} />
                </span>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <span className="inline-flex items-center gap-1 rounded-full px-2 sm:px-2.5 py-0.5 sm:py-1 text-[9.5px] sm:text-[10px] font-semibold bg-secondary hover:bg-muted text-foreground border border-border transition-colors whitespace-nowrap">
                  <RotateCw size={10} style={{ color: "var(--p-accent)" }} />
                  <span>{isID ? "Tap / Geser" : "Tap / Swipe"}</span>
                </span>

                <img
                  src="/Coura - Halo.webp"
                  alt="Coura mascot waving hello"
                  className="w-8 sm:w-11 h-auto drop-shadow-sm select-none shrink-0"
                  loading="eager"
                  draggable={false}
                />
              </div>
            </motion.div>

            {/* Main Editorial Headline */}
            <motion.div variants={fadeUpVariants}>
              <h1 className="font-heading text-[1.28rem] sm:text-[1.85rem] xl:text-[2.05rem] font-extrabold leading-[1.18] tracking-[-0.03em] text-foreground m-0">
                <span className="text-muted-foreground font-semibold block text-xs sm:text-[15px] tracking-normal mb-0.5 sm:mb-1">
                  {t("Hii👋🏻,")}
                </span>
                <span>I&apos;m Muhammad </span>
                <span className="text-gradient">Rakha</span>
                <span> Syamputra</span>
              </h1>
            </motion.div>

            {/* Bio Paragraph */}
            <motion.p
              variants={fadeUpVariants}
              className="text-[11.5px] sm:text-[13.5px] text-muted-foreground leading-relaxed m-0"
            >
              {t("Hero Description")}
            </motion.p>

            {/* Finexy Capsule CTA Row (stopPropagation so tapping CTAs navigates normally) */}
            <motion.div
              variants={fadeUpVariants}
              onClick={(e) => e.stopPropagation()}
              className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-1.5 sm:gap-2 pt-0.5"
            >
              <Link
                to="/projects"
                className="group studio-btn-obsidian px-4 sm:px-5 py-2 sm:py-2.5 text-[11.5px] sm:text-xs"
              >
                <span>{t("View My Projects")}</span>
                <ArrowRight
                  size={13}
                  className="group-hover:translate-x-0.5 transition-transform"
                />
              </Link>

              <div className="grid grid-cols-2 sm:flex items-center gap-1.5 sm:gap-2">
                <a
                  href={cvLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="studio-btn-accent px-3 sm:px-4 py-2 sm:py-2.5 text-[11.5px] sm:text-xs"
                >
                  <Download size={12.5} />
                  <span>{t("Resume")}</span>
                </a>

                <Link
                  to="/contact"
                  className="studio-btn-secondary px-3 sm:px-4 py-2 sm:py-2.5 text-[11.5px] sm:text-xs"
                >
                  <span>{t("Contact Me")}</span>
                  <ArrowUpRight size={12.5} />
                </Link>
              </div>
            </motion.div>
          </div>

          {/* Nested Finexy "Wallets"-Style 3-Tile Snapshot Strip */}
          <motion.div
            variants={fadeUpVariants}
            className="relative z-10 pt-3 sm:pt-3.5 border-t border-border space-y-2"
          >
            <div className="flex items-center justify-between text-[10.5px] sm:text-[11px] font-semibold text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Sparkles size={11} style={{ color: "var(--p-accent)" }} />
                <span>{isID ? "Ringkasan Profil" : "Profile Snapshot"}</span>
              </span>
              <Link
                to="/about"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-0.5 text-foreground hover:underline"
              >
                <span>{isID ? "Detail Profil" : "Full Bio"}</span>
                <ArrowUpRight size={11} />
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
              {heroSnapshots.map((item) => (
                <div
                  key={item.label}
                  className={`rounded-[14px] sm:rounded-[18px] p-2 sm:p-3 flex flex-col justify-between gap-0.5 sm:gap-1 transition-transform hover:-translate-y-0.5 min-w-0 ${
                    item.isHighlight ? "studio-accent-card" : "studio-subcard"
                  }`}
                >
                  <span
                    className={`text-[9.5px] sm:text-[10px] font-semibold truncate ${
                      item.isHighlight ? "opacity-90" : "text-muted-foreground"
                    }`}
                  >
                    {item.label}
                  </span>
                  <span className="font-heading text-[15px] sm:text-xl font-extrabold leading-tight tracking-tight">
                    {item.value}
                  </span>
                  <div className="space-y-0 min-w-0">
                    <p
                      className={`text-[9px] sm:text-[10px] truncate m-0 font-medium ${
                        item.isHighlight ? "opacity-85" : "text-muted-foreground"
                      }`}
                    >
                      {item.meta}
                    </p>
                    <span
                      className={`inline-block text-[8.5px] sm:text-[9.5px] font-bold truncate max-w-full ${
                        item.isHighlight ? "opacity-95" : "text-emerald-600"
                      }`}
                    >
                      ● {item.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.section>

        {/* ═══════════════ BACK FACE: MULTI-QR DIGITAL ID PASS (BIO HUB STYLE) ═══════════════ */}
        <section
          onClick={() => {
            if (swipedRef.current) return;
            triggerFlip(false);
          }}
          role="button"
          tabIndex={isFlipped ? 0 : -1}
          aria-hidden={!isFlipped}
          onKeyDown={(e) => {
            if (e.target !== e.currentTarget) return;
            if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
              e.preventDefault();
              triggerFlip(false);
            }
          }}
          aria-label={
            isID
              ? `QR Code ${activeQr.label} — tap atau geser untuk kembali ke kartu profil`
              : `${activeQr.label} QR Code — tap or swipe to flip back to profile card`
          }
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            transform: "rotateY(180deg) translateZ(1px)",
            pointerEvents: isFlipped ? "auto" : "none",
          }}
          className="col-start-1 row-start-1 h-full w-full studio-bento-card p-4 sm:p-6 lg:p-7 flex flex-col justify-between gap-2.5 sm:gap-3.5 relative overflow-hidden cursor-pointer select-none"
        >
          {/* Ambient Glow Layer */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 12% 14%, var(--p-accent-tint) 0%, transparent 45%)",
            }}
          />

          {/* Top Lanyard Slot + Header Row */}
          <div className="relative z-10 shrink-0 space-y-2">
            <div
              aria-hidden="true"
              className="mx-auto -mt-0.5 w-11 sm:w-14 h-1.5 rounded-full bg-secondary border border-border/90 shadow-inner"
            />

            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-[9.5px] sm:text-[10.5px] font-mono font-bold studio-badge-accent truncate max-w-[185px] sm:max-w-[240px]">
                {activeQr.handle}
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 sm:py-1 text-[9.5px] sm:text-[10.5px] font-semibold bg-secondary hover:bg-muted text-foreground border border-border transition-colors shrink-0">
                <RotateCw size={10.5} style={{ color: "var(--p-accent)" }} />
                <span>{isID ? "Tap Balik" : "Flip Back"}</span>
              </span>
            </div>
          </div>

          {/* Multi-QR Switcher Capsule */}
          <div
            className="relative z-10 mx-auto p-1 rounded-full bg-secondary border border-border inline-flex items-center gap-0.5 sm:gap-1 shrink-0 max-w-full overflow-x-auto no-scrollbar"
            onClick={(e) => e.stopPropagation()}
          >
            {(Object.keys(HOME_QR_TARGETS) as HomeQrTargetKey[]).map((key) => {
              const active = qrTarget === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setQrTarget(key);
                    setCopiedQr(false);
                  }}
                  className={`px-2.5 sm:px-3 py-1 rounded-full text-[10px] sm:text-[10.5px] font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? "bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)] shadow-2xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {HOME_QR_TARGETS[key].label}
                </button>
              );
            })}
          </div>

          {/* Centered QR Code Display with Peeking Coura Mascot */}
          <div className="relative z-10 flex flex-col items-center justify-center text-center my-auto py-0.5">
            <div className="relative">
              <img
                src="/Coura - Peak.webp"
                alt="Coura peeking at QR"
                className="w-9 sm:w-12 h-auto absolute -top-4 -right-4 sm:-top-6 sm:-right-6 drop-shadow-md pointer-events-none select-none"
                loading="lazy"
                draggable={false}
              />
              <div className="p-2.5 sm:p-3.5 rounded-2xl bg-white border border-[#ebecef] shadow-sm">
                <QRCodeSVG
                  value={activeQr.url}
                  size={152}
                  className="w-[116px] h-[116px] sm:w-[148px] sm:h-[148px]"
                  bgColor="#ffffff"
                  fgColor="#141417"
                  level="H"
                  imageSettings={{
                    src: "/letter-r.png",
                    height: 28,
                    width: 28,
                    excavate: true,
                  }}
                />
              </div>
            </div>

            <h2 className="mt-2 sm:mt-3 font-heading font-extrabold text-sm sm:text-base text-foreground m-0">
              {isID ? activeQr.titleId : activeQr.titleEn}
            </h2>
            <p className="text-[10.5px] sm:text-[11.5px] text-muted-foreground mt-0.5 m-0">
              {isID
                ? "Scan QR code, atau tap / geser kartu untuk kembali"
                : "Scan QR code, or tap / swipe card to flip back"}
            </p>
          </div>

          {/* Bottom Quick Share & Save Contact Actions */}
          <div
            className="relative z-10 grid grid-cols-3 gap-1.5 sm:gap-2 pt-0.5 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={handleCopyQrUrl}
              className="studio-btn-secondary py-2 sm:py-2.5 px-2.5 text-[10.5px] sm:text-xs cursor-pointer"
            >
              {copiedQr ? (
                <Check size={13.5} className="text-emerald-500 shrink-0" />
              ) : (
                <Copy size={13.5} className="shrink-0" />
              )}
              <span className="truncate">
                {copiedQr ? (isID ? "Tersalin!" : "Copied!") : "Copy"}
              </span>
            </button>

            <button
              type="button"
              onClick={handleShareQr}
              className="studio-btn-accent py-2 sm:py-2.5 px-2.5 text-[10.5px] sm:text-xs cursor-pointer"
            >
              <Share2 size={13.5} className="shrink-0" />
              <span className="truncate">Share</span>
            </button>

            <button
              type="button"
              onClick={handleSaveVCard}
              className="studio-btn-secondary py-2 sm:py-2.5 px-2.5 text-[10.5px] sm:text-xs cursor-pointer"
            >
              <UserPlus
                size={13.5}
                className="shrink-0"
                style={{ color: "var(--p-accent)" }}
              />
              <span className="truncate">{isID ? "Kontak" : "vCard"}</span>
            </button>
          </div>
        </section>
      </motion.div>
    </div>
  );
};

export default HeroProfileFlipCard;
