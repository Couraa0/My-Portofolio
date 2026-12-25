import { useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";
import AnimatedSection from "@/components/common/AnimatedSection";
import SectionHeader from "@/components/common/SectionHeader";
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
  Terminal,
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
  { label: string; handle: string; title: string; url: string; accent: string }
> = {
  bio: {
    label: "Bio",
    handle: BIO_PROFILE.domain,
    title: "Scan Bio Link Hub",
    url: BIO_PROFILE.bioUrl,
    accent: "linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%)",
  },
  linkedin: {
    label: "LinkedIn",
    handle: "in/rakha05",
    title: "Connect on LinkedIn",
    url: BIO_LINKS.linkedin.url,
    accent: "linear-gradient(135deg, #0A66C2 0%, #0284c7 100%)",
  },
  instagram: {
    label: "Instagram",
    handle: "@couraa0",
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
  accentClass: string;
  iconBgClass: string;
  borderClass: string;
  badgeClass: string;
}

const experienceNodes: HighlightNode[] = [
  {
    icon: <Building2 size={20} />,
    titleKey: "Metland Title",
    subKey: "Metland Sub",
    nodeId: "01",
    matchKeys: ["metropolitan land", "metland"],
    isCurrent: true,
    accentClass: "text-sky-600 dark:text-sky-400",
    iconBgClass: "bg-sky-50 dark:bg-sky-500/10 text-sky-600 dark:text-sky-400",
    borderClass: "hover:border-sky-400/60 dark:hover:border-sky-500/50",
    badgeClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25",
  },
  {
    icon: <Briefcase size={20} />,
    titleKey: "IT PM Intern Title",
    subKey: "IT PM Intern Sub",
    nodeId: "02",
    matchKeys: ["citiasia"],
    accentClass: "text-indigo-600 dark:text-indigo-400",
    iconBgClass: "bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
    borderClass: "hover:border-indigo-400/60 dark:hover:border-indigo-500/50",
    badgeClass: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20",
  },
  {
    icon: <Code2 size={20} />,
    titleKey: "AI Builder Title",
    subKey: "AI Builder Sub",
    nodeId: "03",
    matchKeys: ["blockdev", "block dev"],
    accentClass: "text-cyan-600 dark:text-cyan-400",
    iconBgClass: "bg-cyan-50 dark:bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
    borderClass: "hover:border-cyan-400/60 dark:hover:border-cyan-500/50",
    badgeClass: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20",
  },
  {
    icon: <Rocket size={20} />,
    titleKey: "Co-Founder Tixchain Title",
    subKey: "Co-Founder Tixchain Sub",
    nodeId: "04",
    matchKeys: ["tixchain", "tix chain"],
    accentClass: "text-emerald-600 dark:text-emerald-400",
    iconBgClass: "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    borderClass: "hover:border-emerald-400/60 dark:hover:border-emerald-500/50",
    badgeClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  },
];

const bars = [
  {
    label: "Project & Product Management",
    pct: 90,
    color: "linear-gradient(90deg, #0ea5e9, #38bdf8)",
  },
  {
    label: "Fullstack Web Development",
    pct: 88,
    color: "linear-gradient(90deg, #0284c7, #10b981)",
  },
  {
    label: "Team Leadership",
    pct: 92,
    color: "linear-gradient(90deg, #6366f1, #0ea5e9)",
  },
];

const techHighlights = [
  "Laravel / PHP",
  "React.js",
  "TypeScript",
  "SQL Server",
  "PostgreSQL",
  "Supabase",
  "Agile Scrum",
  "LLM / RAG",
];

const bioPillars = [
  {
    key: "About Paragraph 1",
    tag: "01 · Profile",
    color: "text-sky-600 dark:text-sky-400 bg-sky-500/10 border-sky-500/20",
  },
  {
    key: "About Paragraph 2",
    tag: "02 · Delivery",
    color: "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
  },
  {
    key: "About Paragraph 3",
    tag: "03 · Engineering",
    color: "text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
  },
  {
    key: "About Paragraph 4",
    tag: "04 · Impact",
    color: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  },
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
        // User cancelled native share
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
    { value: "3.97", label: t("GPA"), gradient: "from-sky-500 to-blue-600" },
    { value: "20+", label: t("Projects"), gradient: "from-blue-600 to-cyan-500" },
    { value: "3+", label: t("Yrs Exp"), gradient: "from-sky-600 to-emerald-500" },
  ];

  return (
    <section id="about" className="py-20 sm:py-24 bg-background relative overflow-hidden text-left">
      {/* Subtle Decorative Top Hairline & Ambient Glows */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[780px] h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(14, 165, 233, 0.35), transparent)",
        }}
      />
      <div className="absolute top-24 left-0 w-72 sm:w-[420px] h-72 sm:h-[420px] bg-sky-500/8 dark:bg-sky-500/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-20 right-0 w-72 sm:w-[420px] h-72 sm:h-[420px] bg-indigo-500/8 dark:bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 max-w-6xl relative z-10">
        {/* Section Header */}
        <SectionHeader
          icon={<User size={22} />}
          title={
            <>
              {t("About Me").split(" ")[0]}{" "}
              <span className="bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 bg-clip-text text-transparent">
                {t("About Me").split(" ").slice(1).join(" ")}
              </span>
            </>
          }
          subtitle={t("About Subtitle")}
          mascotSrc="/Coura - Hmm.webp"
          mascotAlt="Coura mascot thinking"
          accentGradient="from-sky-500 to-indigo-600"
          className="mb-10 sm:mb-12"
        />

        {/* Main 2-Column Modern Bento Layout (Top & Bottom Flush Aligned) */}
        <div className="grid grid-cols-1 lg:grid-cols-[316px_1fr] gap-6 items-stretch max-w-6xl mx-auto">
          {/* ── LEFT COLUMN: Portrait & Quick Metrics ── */}
          <AnimatedSection delay={0.05} className="w-full flex flex-col gap-5 h-full">
              {/* 3D Flip Portrait <-> Bio QR Card (Tap or Swipe) */}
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
                  {/* FRONT FACE: Portrait Card */}
                  <div
                    className="col-start-1 row-start-1 relative p-3.5 rounded-[28px] border border-border/80 bg-card/95 backdrop-blur-sm shadow-sm hover:shadow-[0_16px_40px_-18px_rgba(14,165,233,0.32)] hover:border-sky-400/45 transition-all duration-300"
                    style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
                  >
                    <div className="relative rounded-[20px] overflow-hidden bg-gradient-to-b from-sky-100/70 via-slate-100 to-slate-200 dark:from-sky-950/60 dark:via-slate-900 dark:to-slate-950 aspect-[4/5] w-full">
                      {/* Live Status Pill */}
                      <div className="absolute top-3 left-3 z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-emerald-500/25 shadow-sm">
                        <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                        </span>
                        <span className="text-[10px] font-bold text-slate-800 dark:text-slate-100 tracking-wide">
                          Active @ Metland
                        </span>
                      </div>

                      {/* Flip-to-QR Hint Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsFlipped(true);
                        }}
                        className="absolute top-3 right-3 z-20 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 dark:bg-slate-900/90 hover:bg-sky-500 hover:text-white backdrop-blur-md border border-sky-200 dark:border-sky-400/30 text-sky-700 dark:text-sky-300 shadow-sm transition-colors cursor-pointer"
                        title="Flip card untuk melihat QR"
                        aria-label="Flip card untuk melihat QR"
                      >
                        <QrCode size={11} />
                        <span className="text-[10px] font-bold">QR</span>
                      </button>

                      <img
                        src="/Rakha-Formal-NoBg.webp"
                        alt="Muhammad Rakha Syamputra"
                        className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-700 hover:scale-105 pointer-events-none"
                        loading="lazy"
                        draggable={false}
                      />

                      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-background/90 via-background/30 to-transparent z-10 pointer-events-none" />
                    </div>

                    {/* Quick Identity Metadata */}
                    <div className="mt-3.5 px-1 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-heading font-extrabold text-sm text-foreground truncate m-0">
                          M Rakha Syamputra
                        </p>
                        <ShieldCheck size={15} className="text-sky-500 shrink-0" />
                      </div>
                      <p className="text-[11px] font-medium text-muted-foreground m-0">
                        Web Developer · IT Project Manager
                      </p>
                      <div className="pt-2 border-t border-border/60 flex items-center justify-between text-[11px] text-muted-foreground gap-2">
                        <span className="inline-flex items-center gap-1 truncate">
                          <MapPin size={12} className="text-sky-500 shrink-0" /> Bekasi, Indonesia
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-sky-600 dark:text-sky-400 shrink-0">
                          <RotateCw size={10} /> Tap / Swipe
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* BACK FACE: Bio-style Multi-QR Card */}
                  <div
                    className="col-start-1 row-start-1 relative p-4 rounded-[28px] border border-sky-200 dark:border-sky-400/30 bg-gradient-to-b from-white via-sky-50/40 to-white dark:from-slate-900 dark:via-[#0b1730] dark:to-slate-900 shadow-sm flex flex-col justify-between gap-3 overflow-hidden"
                    style={{
                      transform: "rotateY(180deg)",
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                    }}
                  >
                    {/* Lanyard slot notch */}
                    <div className="flex flex-col gap-2.5">
                      <div
                        className="mx-auto w-12 h-1.5 rounded-full bg-slate-200 dark:bg-slate-950/70 border border-slate-300/80 dark:border-sky-400/20 shadow-inner"
                        aria-hidden="true"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-sky-100/80 dark:bg-slate-800/90 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-400/20 truncate max-w-[155px]">
                          {activeQr.handle}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsFlipped(false);
                          }}
                          className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold bg-white dark:bg-slate-800/90 text-slate-700 dark:text-sky-300 border border-slate-200 dark:border-sky-400/25 hover:bg-sky-50 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
                        >
                          <RotateCw size={10} />
                          <span>Flip</span>
                        </button>
                      </div>

                      {/* Multi-QR Switcher Pills */}
                      <div
                        className="mx-auto p-1 rounded-full bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200 dark:border-sky-400/20 inline-flex items-center gap-0.5 max-w-full overflow-x-auto"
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
                              className={`px-2 py-1 rounded-full text-[9.5px] font-bold transition-all whitespace-nowrap cursor-pointer ${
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
                    </div>

                    {/* Centered QR Code with peeking Coura mascot */}
                    <div className="flex flex-col items-center justify-center text-center py-1">
                      <div className="relative">
                        <img
                          src="/Coura - Peak.webp"
                          alt="Coura peeking at QR"
                          className="w-10 h-auto absolute -top-6 -right-4 drop-shadow-md pointer-events-none select-none"
                          draggable={false}
                        />
                        <div className="p-2.5 rounded-2xl bg-white border border-slate-200 dark:border-sky-300/40 dark:ring-4 dark:ring-sky-400/15 shadow-md">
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
                      <p className="mt-2.5 font-heading font-extrabold text-sm text-foreground m-0">
                        {activeQr.title}
                      </p>
                      <p className="text-[10.5px] text-muted-foreground mt-0.5 m-0">
                        Scan QR or tap / swipe to flip back
                      </p>
                    </div>

                    {/* Copy & Share Actions */}
                    <div
                      className="grid grid-cols-2 gap-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={handleCopyQrUrl}
                        className="flex items-center justify-center gap-1.5 rounded-xl py-2 px-3 text-[11px] font-bold border border-border bg-white dark:bg-slate-800/80 hover:bg-sky-50 dark:hover:bg-slate-800 text-foreground transition-all active:scale-95 cursor-pointer"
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
                        className="flex items-center justify-center gap-1.5 rounded-xl py-2 px-3 text-[11px] font-bold text-white shadow-sm transition-all hover:opacity-95 active:scale-95 cursor-pointer"
                        style={{ background: activeQr.accent }}
                      >
                        <Share2 size={13} />
                        <span>Share</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* 3 Mini Stat Cards */}
              <div className="grid grid-cols-3 gap-2.5">
                {stats.map((s) => (
                  <div
                    key={s.label}
                    className="rounded-2xl p-3 text-center bg-card border border-border/80 shadow-sm hover:border-sky-400/40 hover:-translate-y-0.5 transition-all"
                  >
                    <p
                      className={`font-heading font-extrabold text-lg leading-none bg-gradient-to-r ${s.gradient} bg-clip-text text-transparent m-0`}
                    >
                      {s.value}
                    </p>
                    <p className="text-[9.5px] font-semibold text-muted-foreground mt-1.5 uppercase tracking-wider m-0">
                      {s.label}
                    </p>
                  </div>
                ))}
              </div>

              {/* Actions */}
              <div className="grid grid-cols-[1fr_auto] gap-2.5">
                <motion.a
                  href={cvLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex items-center gap-2 rounded-2xl px-4 py-3 text-xs font-bold text-white justify-center shadow-md shadow-sky-500/20 hover:shadow-lg hover:shadow-sky-500/30 transition-all bg-gradient-to-r from-sky-500 to-blue-600"
                >
                  <Download size={14} /> {t("Download CV")}
                </motion.a>
                <Link
                  to="/experience"
                  className="inline-flex items-center justify-center w-11 rounded-2xl border border-border bg-card hover:bg-sky-50 dark:hover:bg-sky-500/10 hover:border-sky-400/50 text-foreground transition-colors"
                  title={t("View All Experience")}
                  aria-label={t("View All Experience")}
                >
                  <ArrowRight size={16} />
                </Link>
              </div>

              {/* Core Proficiencies Card (fills remaining height cleanly) */}
              <div className="flex-1 flex flex-col justify-center rounded-3xl border border-border/80 bg-card p-5 shadow-sm space-y-4">
                <p className="text-[10.5px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-1.5 m-0">
                  <Settings
                    size={12}
                    className="text-sky-500 animate-spin"
                    style={{ animationDuration: "6s" }}
                  />
                  {t("Core Proficiencies")}
                </p>

                <div className="space-y-3.5">
                  {bars.map((s) => (
                    <div key={s.label} className="space-y-1.5 text-left">
                      <div className="flex justify-between text-xs gap-2">
                        <span className="font-semibold text-foreground truncate">{s.label}</span>
                        <span className="font-bold text-sky-600 dark:text-sky-400 font-mono shrink-0">
                          {s.pct}%
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800/80 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${s.pct}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 1, ease: "easeOut" }}
                          className="h-full rounded-full"
                          style={{ background: s.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
          </AnimatedSection>

          {/* ── RIGHT COLUMN: Modern Biography & Scrollable Career Highlights ── */}
          <div className="flex flex-col gap-5 h-full w-full min-w-0">
            {/* Biography Bento Card */}
            <AnimatedSection delay={0.1} className="w-full flex-1 flex flex-col">
              <div className="flex-1 flex flex-col rounded-[28px] border border-border/80 bg-card shadow-sm overflow-hidden">
                {/* Clean Console Topbar */}
                <div className="flex items-center justify-between px-5 py-3 bg-slate-50/90 dark:bg-slate-900/70 border-b border-border/60 shrink-0">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                    </div>
                    <span className="ml-2 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-muted-foreground">
                      <Terminal size={12} className="text-sky-500" />
                      ~/profile/about.md
                    </span>
                  </div>
                  <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
                    UPDATED 2026
                  </span>
                </div>

                {/* Readable 2x2 Narrative Pillars */}
                <div className="flex-1 flex flex-col justify-between p-4 sm:p-5 gap-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {bioPillars.map((pillar) => (
                      <div
                        key={pillar.key}
                        className="rounded-2xl border border-border/60 bg-background/60 dark:bg-slate-900/40 p-3.5 space-y-1.5 hover:border-sky-400/40 transition-colors"
                      >
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9.5px] font-mono font-bold border ${pillar.color}`}
                        >
                          {pillar.tag}
                        </span>
                        <p className="text-xs sm:text-[12.5px] text-slate-700 dark:text-slate-300 leading-relaxed m-0">
                          {t(pillar.key)}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Tech Focus Pills */}
                  <div className="pt-3.5 border-t border-border/60 flex flex-wrap items-center gap-1.5 sm:gap-2">
                    {techHighlights.map((tech) => (
                      <span
                        key={tech}
                        className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-sky-50 dark:bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-200/80 dark:border-sky-500/25"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </AnimatedSection>

            {/* Career & Experience Highlights (Max 2 visible, scroll for the rest) */}
            <AnimatedSection delay={0.18} className="w-full shrink-0">
              <div className="rounded-[28px] border border-border/80 bg-card p-5 shadow-sm space-y-3.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-8 h-8 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 flex items-center justify-center shrink-0">
                      <Briefcase size={15} />
                    </span>
                    <h3 className="font-heading font-extrabold text-base text-foreground m-0 truncate">
                      {t("Career Snapshot")}
                    </h3>
                    <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-100 dark:bg-slate-800 text-muted-foreground border border-border/70 shrink-0">
                      2/{experienceNodes.length} · Scroll
                    </span>
                  </div>
                  <Link
                    to="/experience"
                    className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-sky-600 dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300 px-3 py-1.5 rounded-full bg-sky-50 dark:bg-sky-500/10 border border-sky-200/80 dark:border-sky-500/25 transition-colors shrink-0"
                  >
                    {t("View All Experience")} <ArrowRight size={13} />
                  </Link>
                </div>

                <div className="relative max-h-[208px] overflow-y-auto pr-1.5 space-y-2.5 scroll-smooth overscroll-contain [scrollbar-width:thin] [scrollbar-color:rgba(14,165,233,0.35)_transparent]">
                  {experienceNodes.map((item, i) => {
                    const logoUrl = getCompanyLogo(item.matchKeys);
                    return (
                      <motion.div
                        key={item.nodeId}
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.05 }}
                        className={`relative flex items-start gap-3 p-3.5 rounded-2xl border border-border/70 bg-background/60 dark:bg-slate-900/40 shadow-sm transition-all duration-300 group ${item.borderClass}`}
                      >
                        {/* Logo Container */}
                        <div className="relative z-10 flex-shrink-0 w-11 h-11 rounded-xl bg-white border border-slate-200/90 shadow-sm flex items-center justify-center p-1.5 overflow-hidden transition-transform duration-300 group-hover:scale-105">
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
                              <div
                                className={`fallback-icon w-full h-full hidden items-center justify-center rounded-lg ${item.iconBgClass}`}
                              >
                                {item.icon}
                              </div>
                            </>
                          ) : (
                            <div
                              className={`w-full h-full flex items-center justify-center rounded-lg ${item.iconBgClass}`}
                            >
                              {item.icon}
                            </div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-heading font-bold text-foreground text-[13px] leading-snug m-0 truncate group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                              {t(item.titleKey)}
                            </p>
                            <span
                              className={`inline-flex items-center gap-1 text-[9.5px] font-mono font-bold px-2 py-0.5 rounded-full border shrink-0 ${item.badgeClass}`}
                            >
                              {item.isCurrent && (
                                <span className="relative flex h-1.5 w-1.5 shrink-0" aria-hidden="true">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
                                </span>
                              )}
                              {item.isCurrent ? t("Current Role") : `#${item.nodeId}`}
                            </span>
                          </div>
                          <p className="text-[11.5px] text-muted-foreground mt-1 leading-relaxed m-0 line-clamp-2">
                            {t(item.subKey)}
                          </p>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </AnimatedSection>
          </div>
        </div>

        {/* === PENDIDIKAN (EDUCATION) === */}
        {loading && (
          <div className="mt-20 grid sm:grid-cols-2 gap-6 max-w-6xl mx-auto">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="rounded-3xl border border-border/60 bg-card p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <Skeleton className="w-14 h-14 rounded-2xl shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4 rounded" />
                    <Skeleton className="h-3 w-1/2 rounded" />
                  </div>
                </div>
                <Skeleton className="h-3 w-full rounded" />
                <Skeleton className="h-3 w-2/3 rounded" />
              </div>
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="flex flex-col items-center justify-center gap-3 py-10 text-center rounded-2xl border border-border/60 bg-card/70 p-6 mt-12 max-w-xl mx-auto">
            <p className="text-xs text-muted-foreground">
              Informasi pendidikan lengkap juga tersedia pada Resume/CV atau Official Link Hub.
            </p>
            <Link
              to="/bio"
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold border border-border bg-background hover:bg-muted transition-colors"
            >
              <span>Buka Official Link Hub</span>
            </Link>
          </div>
        )}

        {!loading && !error && education.length > 0 && (
          <div className="mt-16 sm:mt-20 pt-14 sm:pt-16 border-t border-border/60">
            <SectionHeader
              icon={<GraduationCap size={22} />}
              title={t("Education")}
              subtitle={t("Education Subtitle")}
              mascotSrc="/Coura - Peace.webp"
              mascotAlt="Coura mascot celebrating"
              accentGradient="from-sky-500 to-cyan-500"
              className="mb-8 sm:mb-10"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-6xl mx-auto">
              {education.map((edu, index) => (
                <AnimatedSection key={edu.id} delay={index * 0.08}>
                  <motion.div
                    whileHover={{ y: -3 }}
                    className="group p-5 sm:p-6 rounded-[24px] bg-card border border-border/80 shadow-sm flex items-start gap-4 h-full transition-all hover:border-sky-400/45 hover:shadow-[0_14px_32px_-16px_rgba(14,165,233,0.28)]"
                  >
                    <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-white flex items-center justify-center p-2 border border-slate-200/90 shadow-sm">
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
                        className={`text-sky-600 w-6 h-6 fallback-icon ${
                          edu.logo ? "hidden" : "flex"
                        }`}
                      />
                    </div>

                    <div className="flex-1 flex flex-col min-w-0 text-left">
                      <div className="flex justify-between items-start gap-2 mb-1">
                        <h3 className="font-heading font-bold text-base text-foreground group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors line-clamp-2 leading-snug m-0">
                          {edu.school}
                        </h3>
                        {edu.gpa && (
                          <span className="font-mono text-[10px] font-bold text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-500/10 px-2.5 py-0.5 border border-sky-200 dark:border-sky-500/25 rounded-full shrink-0">
                            GPA {edu.gpa}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mb-3 leading-relaxed">
                        {edu.degree}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground font-mono mt-auto pt-2.5 border-t border-border/50 w-full">
                        <span className="flex items-center gap-1">
                          <MapPin size={12} className="text-sky-500" />
                          {edu.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar size={12} className="text-sky-500" />
                          {edu.period}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                </AnimatedSection>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default About;
