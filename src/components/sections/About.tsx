import { useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";
import AnimatedSection from "@/components/common/AnimatedSection";
import SectionHeader from "@/components/common/SectionHeader";
import ScrollSectionConnector, {
  CardGridCircuit,
  CardPairConnector,
} from "@/components/common/ScrollSectionConnector";
import {
  ArrowRight,
  Briefcase,
  Building2,
  Calendar,
  Check,
  Code2,
  Copy,
  Download,
  GraduationCap,
  MapPin,
  QrCode,
  Rocket,
  RotateCw,
  Settings,
  Share2,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { useCVLink } from "@/hooks/useCVLink";
import { BIO_LINKS, BIO_PROFILE } from "@/data/bioLinks";
import {
  getEducation,
  getExperiences,
  type Education as DBEdu,
  type Experience as DBExp,
} from "@/lib/supabase";

type QrTargetKey = "bio" | "linkedin" | "instagram" | "portfolio";

const QR_TARGETS: Record<
  QrTargetKey,
  { label: string; handle: string; title: string; url: string }
> = {
  bio: {
    label: "Bio",
    handle: BIO_PROFILE.domain,
    title: "Scan Bio Link Hub",
    url: BIO_PROFILE.bioUrl,
  },
  linkedin: {
    label: "LinkedIn",
    handle: "in/rakha05",
    title: "Connect on LinkedIn",
    url: BIO_LINKS.linkedin.url,
  },
  instagram: {
    label: "Instagram",
    handle: "@couraa0",
    title: "Follow on Instagram",
    url: BIO_LINKS.instagram.url,
  },
  portfolio: {
    label: "Portfolio",
    handle: "mrakha.my.id",
    title: "Visit Web Portfolio",
    url: BIO_PROFILE.portfolioUrl,
  },
};

interface Education {
  id: string;
  degree: string;
  school: string;
  location: string;
  period: string;
  gpa: string;
  logo?: string;
}

function adaptEdu(e: DBEdu): Education {
  return {
    id: e.id!,
    degree: e.degree,
    school: e.school,
    location: e.location,
    period: e.period,
    gpa: e.gpa,
    logo: e.logo_url,
  };
}

interface HighlightNode {
  icon: React.ReactNode;
  titleKey: string;
  subKey: string;
  nodeId: string;
  matchKeys: string[];
  isCurrent?: boolean;
}

const experienceNodes: HighlightNode[] = [
  {
    icon: <Building2 size={18} />,
    titleKey: "Metland Title",
    subKey: "Metland Sub",
    nodeId: "01",
    matchKeys: ["metropolitan land", "metland"],
    isCurrent: true,
  },
  {
    icon: <Briefcase size={18} />,
    titleKey: "IT PM Intern Title",
    subKey: "IT PM Intern Sub",
    nodeId: "02",
    matchKeys: ["citiasia"],
  },
  {
    icon: <Code2 size={18} />,
    titleKey: "AI Builder Title",
    subKey: "AI Builder Sub",
    nodeId: "03",
    matchKeys: ["blockdev", "block dev"],
  },
  {
    icon: <Rocket size={18} />,
    titleKey: "Co-Founder Tixchain Title",
    subKey: "Co-Founder Tixchain Sub",
    nodeId: "04",
    matchKeys: ["tixchain", "tix chain"],
  },
];

const bars = [
  { label: "Project & Product Management", pct: 90 },
  { label: "Fullstack Web Development", pct: 88 },
  { label: "Team Leadership", pct: 92 },
];

const techHighlights = [
  "Laravel / PHP",
  "React.js",
  "TypeScript",
  "Node.js",
  "SQL Server & SSMS",
  "DBX",
  "PostgreSQL",
  "Supabase",
  "Cloudflare",
  "Agile Scrum",
  "LLM / RAG",
];

const bioPillars = [
  { key: "About Paragraph 1", tag: "01 · Profile" },
  { key: "About Paragraph 2", tag: "02 · Delivery" },
  { key: "About Paragraph 3", tag: "03 · Engineering" },
  { key: "About Paragraph 4", tag: "04 · Impact" },
];

const About = () => {
  const { t } = useTranslation();
  const { cvLink } = useCVLink();
  const [education, setEducation] = useState<Education[]>([]);
  const [dbExperiences, setDbExperiences] = useState<DBExp[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const [qrTarget, setQrTarget] = useState<QrTargetKey>("bio");
  const [copiedQr, setCopiedQr] = useState(false);
  const swipeRef = useRef<{ x: number; y: number } | null>(null);
  const didSwipeRef = useRef(false);

  const activeQr = QR_TARGETS[qrTarget];

  const handleCardPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button, a")) return;
    swipeRef.current = { x: e.clientX, y: e.clientY };
    didSwipeRef.current = false;
  };

  const handleCardPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!swipeRef.current) return;
    const dx = e.clientX - swipeRef.current.x;
    const dy = e.clientY - swipeRef.current.y;
    swipeRef.current = null;
    if (Math.abs(dx) >= 38 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      didSwipeRef.current = true;
      setIsFlipped((prev) => !prev);
    }
  };

  const handleCardClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button, a")) return;
    if (didSwipeRef.current) {
      didSwipeRef.current = false;
      return;
    }
    setIsFlipped((prev) => !prev);
  };

  const handleCopyQrUrl = async () => {
    try {
      await navigator.clipboard.writeText(activeQr.url);
      setCopiedQr(true);
      toast.success(`${activeQr.label} link copied!`);
      setTimeout(() => setCopiedQr(false), 2000);
    } catch {
      toast.error("Failed to copy link.");
    }
  };

  const handleShareQr = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${BIO_PROFILE.name} — ${activeQr.label}`,
          text: `Connect with ${BIO_PROFILE.name}`,
          url: activeQr.url,
        });
      } catch {
        // cancelled
      }
    } else {
      await handleCopyQrUrl();
    }
  };

  useEffect(() => {
    getEducation()
      .then((data) => {
        setEducation(data.map(adaptEdu));
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));

    getExperiences()
      .then((data) => {
        setDbExperiences(data);
      })
      .catch((e) => console.error("Failed to load experiences:", e));
  }, []);

  const getCompanyLogo = (matchKeys: string[]) => {
    const match = dbExperiences.find((exp) =>
      matchKeys.some((key) => exp.company.toLowerCase().includes(key.toLowerCase()))
    );
    return match?.logo_url || null;
  };

  const stats = [
    { value: "3.97", label: t("GPA"), isHighlight: true },
    { value: "20+", label: t("Projects"), isHighlight: false },
    { value: "3+", label: t("Yrs Exp"), isHighlight: false },
  ];

  return (
    <section id="about" className="studio-page-ambient pt-[84px] sm:pt-24 lg:pt-[104px] pb-6 sm:pb-12 relative overflow-hidden text-left">
      <div className="container mx-auto px-3.5 sm:px-6 max-w-6xl relative z-10">
        <SectionHeader
          icon={<User size={18} />}
          title={
            <>
              {t("About Me").split(" ")[0]}{" "}
              <span className="text-gradient">
                {t("About Me").split(" ").slice(1).join(" ")}
              </span>
            </>
          }
          subtitle={t("About Subtitle")}
          mascotSrc="/Coura - Hmm.webp"
          mascotAlt="Coura mascot thinking"
          className="mb-4 sm:mb-7"
        />

        {/* 2-Column Executive Studio Bento Layout (Symmetrical Desktop Height, Flush Compact Mobile) */}
        <div className="relative grid grid-cols-1 lg:grid-cols-[310px_1fr] gap-3.5 sm:gap-5 items-stretch max-w-6xl mx-auto">
          {/* LEFT COLUMN */}
          <AnimatedSection delay={0.05} className="w-full flex flex-col gap-2.5 sm:gap-3.5 h-full">
            {/* 3D Flip Portrait <-> Studio QR Pass */}
            <div
              className="relative w-full select-none cursor-pointer touch-pan-y"
              style={{ perspective: "1200px" }}
              role="button"
              tabIndex={0}
              aria-label={
                isFlipped
                  ? "QR code card. Tap or swipe to flip back to profile photo."
                  : "Profile photo card. Tap or swipe to flip and show QR code."
              }
              onPointerDown={handleCardPointerDown}
              onPointerUp={handleCardPointerUp}
              onPointerCancel={() => {
                swipeRef.current = null;
              }}
              onClick={handleCardClick}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setIsFlipped((prev) => !prev);
                }
              }}
            >
              <motion.div
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ type: "spring", stiffness: 230, damping: 24, mass: 0.9 }}
                style={{ transformStyle: "preserve-3d" }}
                className="grid w-full"
              >
                {/* FRONT FACE */}
                <div
                  className="col-start-1 row-start-1 relative p-3 sm:p-3.5 studio-bento-card studio-bento-card-hover"
                  style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
                >
                  <div className="relative rounded-[15px] sm:rounded-[20px] overflow-hidden bg-secondary border border-border h-[228px] sm:h-auto sm:aspect-[4/5] w-full">
                    <div className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 z-20 inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:py-1 rounded-full bg-card/95 backdrop-blur-md border border-border shadow-2xs">
                      <span className="relative flex h-1.5 w-1.5 sm:h-2 sm:w-2 shrink-0">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 sm:h-2 sm:w-2 bg-emerald-500" />
                      </span>
                      <span className="text-[9.5px] sm:text-[10px] font-bold text-foreground tracking-wide">
                        Active @ Metland
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsFlipped(true);
                      }}
                      className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 z-20 inline-flex items-center gap-1 px-2.5 py-0.5 sm:py-1 rounded-full bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)] shadow-xs transition-transform hover:scale-105 cursor-pointer"
                      title="Flip card untuk melihat QR"
                      aria-label="Flip card untuk melihat QR"
                    >
                      <QrCode size={10.5} />
                      <span className="text-[9.5px] sm:text-[10px] font-bold">QR</span>
                    </button>

                    <img
                      src="/Rakha-Formal-NoBg.webp"
                      alt="Muhammad Rakha Syamputra"
                      className="absolute inset-0 w-full h-full object-contain object-bottom sm:object-cover sm:object-top transition-transform duration-700 hover:scale-105 pointer-events-none"
                      loading="lazy"
                      draggable={false}
                    />
                  </div>

                  <div className="mt-2.5 sm:mt-3.5 px-1 space-y-1.5 sm:space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-heading font-extrabold text-sm text-foreground truncate m-0">
                        M Rakha Syamputra
                      </p>
                      <ShieldCheck size={15} style={{ color: "var(--p-accent)" }} className="shrink-0" />
                    </div>
                    <p className="text-[11.5px] font-medium text-muted-foreground m-0">
                      Web Developer · IT Project Manager
                    </p>
                    <div className="pt-2 border-t border-border flex items-center justify-between text-[11px] text-muted-foreground gap-2">
                      <span className="inline-flex items-center gap-1 truncate">
                        <MapPin size={12} style={{ color: "var(--p-accent)" }} className="shrink-0" />
                        <span>Bekasi, Indonesia</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-foreground shrink-0">
                        <RotateCw size={10} /> Flip
                      </span>
                    </div>
                  </div>
                </div>

                {/* BACK FACE */}
                <div
                  className="col-start-1 row-start-1 relative p-4 studio-bento-card flex flex-col justify-between gap-3 overflow-hidden"
                  style={{
                    transform: "rotateY(180deg)",
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                  }}
                >
                  <div className="flex flex-col gap-2.5">
                    <div className="mx-auto w-12 h-1.5 rounded-full bg-secondary border border-border" />
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold studio-badge-accent truncate max-w-[155px]">
                        {activeQr.handle}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsFlipped(false);
                        }}
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold bg-secondary text-foreground border border-border shrink-0 cursor-pointer"
                      >
                        <RotateCw size={10} />
                        <span>Flip</span>
                      </button>
                    </div>

                    <div
                      className="mx-auto p-1 rounded-full bg-secondary border border-border inline-flex items-center gap-0.5 max-w-full overflow-x-auto"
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
                            className={`px-2.5 py-1 rounded-full text-[9.5px] font-bold transition-all whitespace-nowrap cursor-pointer ${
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
                  </div>

                  <div className="flex flex-col items-center justify-center text-center py-1">
                    <div className="relative">
                      <img
                        src="/Coura - Peak.webp"
                        alt="Coura peeking at QR"
                        className="w-10 h-auto absolute -top-6 -right-4 drop-shadow-sm pointer-events-none select-none"
                        draggable={false}
                      />
                      <div className="p-2.5 rounded-2xl bg-white border border-[#ebecef] shadow-xs">
                        <QRCodeSVG
                          value={activeQr.url}
                          size={152}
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
                    <p className="mt-2.5 font-heading font-extrabold text-sm text-foreground m-0">
                      {activeQr.title}
                    </p>
                    <p className="text-[10.5px] text-muted-foreground mt-0.5 m-0">
                      Scan QR or tap / swipe to flip back
                    </p>
                  </div>

                  <div
                    className="grid grid-cols-2 gap-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={handleCopyQrUrl}
                      className="studio-btn-secondary py-2 px-3 text-[11px] cursor-pointer"
                    >
                      {copiedQr ? (
                        <>
                          <Check size={13} className="text-emerald-500" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy size={13} />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleShareQr}
                      className="studio-btn-accent py-2 px-3 text-[11px] cursor-pointer"
                    >
                      <Share2 size={13} />
                      <span>Share</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* 3 Finexy Mini Stat Cards */}
            <div className="grid grid-cols-3 gap-1.5 sm:gap-2 w-full">
              {stats.map((s) => (
                <div
                  key={s.label}
                  className={`rounded-[14px] sm:rounded-[18px] p-2 sm:p-2.5 text-center transition-transform hover:-translate-y-0.5 ${
                    s.isHighlight ? "studio-accent-card" : "studio-bento-card"
                  }`}
                >
                  <p className="font-heading font-extrabold text-[15px] sm:text-lg leading-none m-0">
                    {s.value}
                  </p>
                  <p
                    className={`text-[9.5px] sm:text-[10px] font-semibold mt-1 truncate m-0 ${
                      s.isHighlight ? "opacity-90" : "text-muted-foreground"
                    }`}
                  >
                    {s.label}
                  </p>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="grid grid-cols-[1fr_auto] gap-2 w-full">
              <a
                href={cvLink}
                target="_blank"
                rel="noopener noreferrer"
                className="studio-btn-obsidian px-4 py-2 sm:py-2.5 text-xs"
              >
                <Download size={13} />
                <span>{t("Download CV")}</span>
              </a>
              <Link
                to="/experience"
                className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-border bg-card hover:bg-[var(--p-obsidian)] text-foreground hover:text-[var(--p-obsidian-on)] transition-colors"
                title={t("View All Experience")}
                aria-label={t("View All Experience")}
              >
                <ArrowRight size={14} />
              </Link>
            </div>

            {/* Core Proficiencies Bento Card */}
            <div className="flex-1 flex flex-col justify-center studio-bento-card p-3.5 sm:p-5 space-y-2.5 sm:space-y-3.5">
              <p className="text-xs font-bold text-foreground flex items-center gap-1.5 m-0">
                <Settings
                  size={13}
                  style={{ color: "var(--p-accent)", animationDuration: "6s" }}
                  className="animate-spin"
                />
                <span>{t("Core Proficiencies")}</span>
              </p>

              <div className="space-y-3">
                {bars.map((s) => (
                  <div key={s.label} className="space-y-1.5 text-left">
                    <div className="flex justify-between text-xs gap-2">
                      <span className="font-semibold text-foreground truncate">{s.label}</span>
                      <span className="font-bold text-muted-foreground font-mono shrink-0 text-[11px]">
                        {s.pct}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full studio-hatched-track overflow-hidden p-[1.5px]">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${s.pct}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.9, ease: "easeOut" }}
                        className="h-full rounded-full studio-accent-fill"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </AnimatedSection>

          {/* Card-to-Card Bridge Linking Left Profile Column & Right Executive Summary / Career Column */}
          <CardPairConnector desktopLeftCalc="calc(310px + 0.625rem)" />

          {/* RIGHT COLUMN */}
          <div className="flex flex-col gap-4 h-full w-full min-w-0">
            {/* Biography Bento Card */}
            <AnimatedSection delay={0.1} className="w-full flex-1 flex flex-col">
              <div className="flex-1 flex flex-col studio-bento-card overflow-hidden">
                <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-border shrink-0">
                  <div className="flex items-center gap-2">
                    <Sparkles size={14} style={{ color: "var(--p-accent)" }} />
                    <span className="font-heading text-xs sm:text-sm font-extrabold text-foreground">
                      Executive Summary
                    </span>
                  </div>
                  <span className="text-[10.5px] font-semibold px-2.5 py-0.5 rounded-full studio-badge-accent">
                    Updated 2026
                  </span>
                </div>

                <div className="flex-1 flex flex-col justify-between p-3.5 sm:p-5 gap-3 sm:gap-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                    {bioPillars.map((pillar) => (
                      <div
                        key={pillar.key}
                        className="studio-subcard p-3 sm:p-3.5 space-y-1.5"
                      >
                        <span className="inline-flex items-center px-2 sm:px-2.5 py-0.5 rounded-full text-[9.5px] sm:text-[10px] font-semibold bg-card text-foreground border border-border">
                          {pillar.tag}
                        </span>
                        <p className="text-[11.5px] sm:text-xs text-muted-foreground leading-relaxed m-0">
                          {t(pillar.key)}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2.5 sm:pt-3 border-t border-border flex flex-wrap items-center gap-1 sm:gap-1.5">
                    {techHighlights.map((tech) => (
                      <span
                        key={tech}
                        className="inline-flex items-center px-2 sm:px-2.5 py-0.5 rounded-full text-[10.5px] sm:text-[11px] font-semibold bg-secondary text-foreground border border-border"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </AnimatedSection>

            {/* Career Highlights Bento Card */}
            <AnimatedSection delay={0.16} className="w-full shrink-0">
              <div className="studio-bento-card p-3.5 sm:p-5 space-y-2.5 sm:space-y-3">
                <div className="flex items-center justify-between gap-2 flex-nowrap">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-[9px] sm:rounded-[10px] bg-secondary text-foreground border border-border flex items-center justify-center shrink-0">
                      <Briefcase size={12} />
                    </span>
                    <h3 className="font-heading font-extrabold text-[13.5px] sm:text-[15px] text-foreground m-0 truncate">
                      {t("Career Snapshot")}
                    </h3>
                  </div>
                  <Link
                    to="/experience"
                    className="studio-btn-obsidian px-2.5 sm:px-3.5 py-1 sm:py-1.5 text-[11px] sm:text-xs shrink-0"
                  >
                    <span>{t("View All Experience")}</span>
                    <ArrowRight size={11.5} />
                  </Link>
                </div>

                <div className="relative max-h-[208px] sm:max-h-[214px] overflow-y-auto studio-bento-scroll pr-1 space-y-2 sm:space-y-2.5 scroll-smooth overscroll-contain">
                  {experienceNodes.map((item) => {
                    const logoUrl = getCompanyLogo(item.matchKeys);
                    return (
                      <div
                        key={item.nodeId}
                        className="studio-subcard flex items-start gap-2.5 sm:gap-3 p-2.5 sm:p-3.5 group"
                      >
                        <div className="flex-shrink-0 w-9 h-9 sm:w-11 sm:h-11 rounded-[11px] sm:rounded-[15px] bg-white border border-[#ebecef] flex items-center justify-center p-1 sm:p-1.5 overflow-hidden">
                          {logoUrl ? (
                            <>
                              <img
                                src={logoUrl}
                                alt={t(item.titleKey)}
                                className="object-contain w-full h-full"
                                loading="lazy"
                                onError={(e) => {
                                  e.currentTarget.style.display = "none";
                                  const fallback =
                                    e.currentTarget.parentElement?.querySelector(".fallback-icon");
                                  if (fallback) {
                                    (fallback as HTMLElement).classList.remove("hidden");
                                    (fallback as HTMLElement).classList.add("flex");
                                  }
                                }}
                              />
                              <div className="fallback-icon w-full h-full hidden items-center justify-center text-zinc-700">
                                {item.icon}
                              </div>
                            </>
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-zinc-700">
                              {item.icon}
                            </div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-heading font-extrabold text-foreground text-[13px] leading-snug m-0 truncate">
                              {t(item.titleKey)}
                            </p>
                            <span
                              className={`inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border shrink-0 ${
                                item.isCurrent
                                  ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25"
                                  : "bg-card text-muted-foreground border-border"
                              }`}
                            >
                              {item.isCurrent && (
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              )}
                              {item.isCurrent ? t("Current Role") : `#${item.nodeId}`}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1 leading-relaxed m-0 line-clamp-2">
                            {t(item.subKey)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </AnimatedSection>
          </div>
        </div>

        {/* === EDUCATION BENTO GRID === */}
        {loading && (
          <div className="mt-10 sm:mt-12 pt-2">
            <SectionHeader
              icon={<GraduationCap size={18} />}
              title={t("Education")}
              subtitle={t("Education Subtitle")}
              mascotSrc="/Coura - Peace.webp"
              mascotAlt="Coura mascot celebrating"
              className="mb-5 sm:mb-6"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 max-w-6xl mx-auto items-stretch">
              {Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="studio-bento-card p-4 sm:p-5 flex items-start gap-3.5">
                  <Skeleton className="w-12 h-12 rounded-[15px] shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <Skeleton className="h-4 w-3/5 rounded-md" />
                      <Skeleton className="h-5 w-16 rounded-full shrink-0" />
                    </div>
                    <Skeleton className="h-3.5 w-4/5 rounded-md" />
                    <div className="pt-2.5 mt-2 border-t border-border flex items-center gap-3">
                      <Skeleton className="h-3 w-24 rounded-md" />
                      <Skeleton className="h-3 w-24 rounded-md" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!loading && error && (
          <div className="studio-bento-card flex flex-col items-center justify-center gap-3 py-10 text-center p-6 mt-12 max-w-xl mx-auto">
            <p className="text-xs text-muted-foreground">
              Informasi pendidikan lengkap juga tersedia pada Resume/CV atau Official Link Hub.
            </p>
            <Link to="/bio" className="studio-btn-obsidian px-5 py-2 text-xs">
              <span>Buka Official Link Hub</span>
            </Link>
          </div>
        )}

        {!loading && !error && education.length > 0 && (
          <>
            <ScrollSectionConnector variant="converge" className="mt-2 sm:mt-4" />
            <div className="mt-2 sm:mt-3 pt-1">
            <SectionHeader
              icon={<GraduationCap size={18} />}
              title={t("Education")}
              subtitle={t("Education Subtitle")}
              mascotSrc="/Coura - Peace.webp"
              mascotAlt="Coura mascot celebrating"
              className="mb-4 sm:mb-6"
            />

            <div className="relative max-w-6xl mx-auto">
              <CardGridCircuit compact />
              <div className="relative z-[2] grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-5 items-stretch">
                {education.map((edu, index) => (
                <AnimatedSection key={edu.id} delay={index * 0.06} className="h-full">
                  <div className="studio-bento-card studio-bento-card-hover p-3.5 sm:p-5 flex items-start gap-3 sm:gap-3.5 h-full">
                    <div className="flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-[12px] sm:rounded-[15px] bg-white flex items-center justify-center p-1.5 border border-[#ebecef]">
                      {edu.logo ? (
                        <img
                          src={edu.logo}
                          alt={edu.school}
                          className="object-contain w-full h-full"
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                            const fallback =
                              e.currentTarget.parentElement?.querySelector(".fallback-icon");
                            if (fallback) {
                              (fallback as HTMLElement).classList.remove("hidden");
                              (fallback as HTMLElement).classList.add("flex");
                            }
                          }}
                        />
                      ) : null}
                      <GraduationCap
                        className={`text-zinc-700 w-5 h-5 fallback-icon ${
                          edu.logo ? "hidden" : "flex"
                        }`}
                      />
                    </div>

                    <div className="flex-1 flex flex-col min-w-0 text-left h-full">
                      <div className="flex justify-between items-start gap-2 mb-1">
                        <h3 className="font-heading font-extrabold text-sm sm:text-[15px] text-foreground line-clamp-2 leading-snug m-0">
                          {edu.school}
                        </h3>
                        {edu.gpa && (
                          <span className="text-[10.5px] font-semibold px-2.5 py-0.5 rounded-full studio-badge-accent shrink-0">
                            GPA {edu.gpa}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
                        {edu.degree}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 text-[11.5px] text-muted-foreground font-medium mt-auto pt-2.5 border-t border-border w-full">
                        <span className="flex items-center gap-1">
                          <MapPin size={11} style={{ color: "var(--p-accent)" }} />
                          <span>{edu.location}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar size={11} style={{ color: "var(--p-accent)" }} />
                          <span>{edu.period}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </AnimatedSection>
                ))}
              </div>
            </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default About;
