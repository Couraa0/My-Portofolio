import { motion, Variants } from "framer-motion";
import { Link, useOutletContext } from "react-router-dom";
import {
  ArrowRight,
  Sparkles,
  Github,
  Linkedin,
  Link2,
  Loader2,
} from "lucide-react";
import { useState, useEffect, lazy, Suspense } from "react";
import { useTranslation } from "react-i18next";
import { Helmet } from "react-helmet-async";
import { useCVLink } from "@/hooks/useCVLink";
import { HeroBanner } from "@/components/HeroBanner";
import LazyViewportSection from "@/components/LazyViewportSection";
import { getBioWhiteCardStyle, useIsDark } from "@/lib/bioSurface";
import { TiltGlassCard } from "@/components/bio/TiltGlassCard";

const FeaturedProjects = lazy(() => import("@/components/FeaturedProjects"));
const Skills = lazy(() => import("@/components/Skills"));
const HomeAchievements = lazy(() => import("@/components/HomeAchievements"));
const SocialFeed = lazy(() => import("@/components/SocialFeed"));
const DecryptionGame = lazy(() => import("@/components/DecryptionGame"));

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};
const fadeUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.25, 0.4, 0.25, 1] as const },
  },
};

const typingRoles = [
  "IT Project Manager",
  "Product Manager",
  "Software Developer",
  "Tech Leader",
];

const TypingRoles = ({ roles }: { roles: string[] }) => {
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
        className="inline-block w-[2px] h-[14px] bg-current ml-0.5 align-middle"
        style={{
          animation: "blink 1s step-end infinite",
        }}
      />
    </>
  );
};

const COURA_TIPS = [
  { img: "/Coura - Halo.png", tag: "Coura Ready", msg: "Hi! Tap any card or flip the showcase for a quick QR share!" },
  { img: "/Coura - Idea.png", tag: "Fun Fact", msg: "20+ IT, AI & web projects shipped across PM & dev roles." },
  { img: "/Coura - Peace.png", tag: "Achievement", msg: "1st Place National Business Case & Top 10 AI Impact Challenge!" },
  { img: "/Coura - Peak.png", tag: "Pro Tip", msg: "Scroll down to test the retro terminal Cyber Decryptor mini-game!" },
];

const Index = () => {
  const { t } = useTranslation();
  const { cvLink } = useCVLink();
  const isDark = useIsDark();
  const [couraIdx, setCouraIdx] = useState(0);
  const context = useOutletContext<{ layoutMode: string }>();
  const layoutMode = context?.layoutMode || "navbar";
  const couraTip = COURA_TIPS[couraIdx];

  return (
    <>
      <Helmet>
        <title>Muhammad Rakha Syamputra — IT Project Manager & Software Developer</title>
        <meta name="description" content="Portofolio resmi Muhammad Rakha Syamputra, seorang IT Project Manager dan Software Developer berpengalaman dari Indonesia. Spesialis manajemen proyek IT dan pengembangan aplikasi web modern." />
        <link rel="canonical" href="https://www.mrakha.my.id/" />
        <meta property="og:title" content="Muhammad Rakha Syamputra — IT Project Manager & Software Developer" />
        <meta property="og:description" content="Portofolio resmi Muhammad Rakha Syamputra. Spesialis manajemen proyek teknologi dan pengembangan perangkat lunak modern." />
        <meta property="og:url" content="https://www.mrakha.my.id/" />
      </Helmet>
      {/* ═══════════════ HERO SECTION ═══════════════ */}
      <section className={`relative min-h-screen flex items-center overflow-hidden ${layoutMode === "sidebar" ? "pt-10" : "pt-24 sm:pt-28"} pb-12 sm:pb-16`}>
        <div className="container mx-auto px-4 sm:px-6 max-w-6xl relative z-10 w-full">
          <div className={`grid ${layoutMode === "navbar" ? "lg:grid-cols-12" : "grid-cols-1 md:-mt-10"} gap-6 lg:gap-8 items-center`}>

            {/* ═════ LEFT: CRISP WHITE HERO CARD ═════ */}
            <motion.div
              variants={container}
              initial="hidden"
              animate="show"
              className={`order-1 ${layoutMode === "navbar" ? "lg:col-span-6" : "mx-auto w-full max-w-4xl"}`}
            >
              <TiltGlassCard
                maxTilt={2.8}
                glowColor="rgba(56, 189, 248, 0.22)"
                className="rounded-3xl"
              >
                <div
                  className="relative rounded-3xl p-6 sm:p-8 space-y-5 text-center lg:text-left overflow-hidden"
                  style={getBioWhiteCardStyle(isDark)}
                >
                  {/* Top Specular Gradient Strip */}
                  <div
                    className="absolute top-0 left-10 right-10 h-[2.5px] rounded-b-full opacity-80"
                    style={{
                      background: "linear-gradient(90deg, transparent, #2563eb, #0ea5e9, transparent)",
                    }}
                  />

                  {/* Hiring Status & Fixed-Width Typing Role Pills */}
                  <motion.div
                    variants={fadeUp}
                    className={`flex flex-wrap items-center gap-2 justify-center ${layoutMode === "navbar" ? "lg:justify-start" : ""}`}
                  >
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold border"
                      style={{
                        backgroundColor: isDark ? "rgba(16, 185, 129, 0.16)" : "rgba(16, 185, 129, 0.1)",
                        borderColor: "rgba(16, 185, 129, 0.3)",
                        color: isDark ? "#34d399" : "#047857",
                      }}
                    >
                      <span
                        className="w-2 h-2 rounded-full animate-pulse shrink-0"
                        style={{ backgroundColor: "#10b981" }}
                      />
                      {t("Available for Work")}
                    </span>

                    <div
                      className="rounded-full px-3.5 py-1.5 text-xs font-semibold inline-flex items-center gap-2 border"
                      style={{
                        backgroundColor: isDark ? "rgba(56, 189, 248, 0.12)" : "rgba(37, 99, 235, 0.08)",
                        borderColor: isDark ? "rgba(56, 189, 248, 0.25)" : "rgba(37, 99, 235, 0.2)",
                        color: isDark ? "#7dd3fc" : "#1d4ed8",
                      }}
                    >
                      <Sparkles size={11} className="shrink-0" />
                      <span className="inline-block w-[162px] text-left whitespace-nowrap overflow-hidden">
                        <TypingRoles roles={typingRoles} />
                      </span>
                    </div>
                  </motion.div>

                  {/* Main Headline */}
                  <motion.div variants={fadeUp}>
                    <h1 className="font-heading text-3xl sm:text-[2.85rem] lg:text-[3.1rem] xl:text-[3.35rem] font-extrabold leading-[1.14] tracking-tight text-foreground">
                      {t("Hii👋🏻,")}{" "}
                      <span
                        className="block mt-1 bg-clip-text text-transparent pb-1 break-words"
                        style={{
                          backgroundImage: isDark
                            ? "linear-gradient(135deg, #60a5fa 0%, #38bdf8 55%, #a5b4fc 100%)"
                            : "linear-gradient(135deg, #1d4ed8 0%, #2563eb 50%, #3730a3 100%)",
                        }}
                      >
                        I'm Muhammad Rakha Syamputra
                      </span>
                    </h1>
                  </motion.div>

                  {/* Bio Paragraph */}
                  <motion.p
                    variants={fadeUp}
                    className={`text-xs sm:text-[15px] text-muted-foreground leading-relaxed ${layoutMode === "navbar" ? "max-w-xl mx-auto lg:mx-0" : "max-w-3xl mx-auto"}`}
                  >
                    {t("Hero Description")}
                  </motion.p>

                  {/* CTA Buttons */}
                  <motion.div
                    variants={fadeUp}
                    className={`flex flex-wrap gap-2.5 pt-1 justify-center ${layoutMode === "navbar" ? "lg:justify-start" : ""}`}
                  >
                    <Link
                      to="/projects"
                      className="group rounded-full px-5 py-2.5 text-xs sm:text-sm font-bold text-white transition-all duration-300 hover:scale-[1.03] shadow-lg shadow-blue-600/20 inline-flex items-center justify-center gap-2"
                      style={{
                        background: "linear-gradient(135deg, #1d4ed8 0%, #2563eb 55%, #0284c7 100%)",
                      }}
                    >
                      {t("View My Projects")}
                      <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
                    </Link>

                    <a
                      href={cvLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-slate-200 dark:border-sky-400/25 px-5 py-2.5 text-xs sm:text-sm font-bold transition-all duration-300 hover:scale-[1.03] bg-slate-100/80 dark:bg-slate-800/80 text-foreground hover:border-blue-500 hover:text-blue-600 dark:hover:text-sky-300 inline-flex items-center justify-center gap-2"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="7 10 12 15 17 10" />
                        <line x1="12" x2="12" y1="15" y2="3" />
                      </svg>
                      {t("Resume")}
                    </a>

                    <Link
                      to="/contact"
                      className="rounded-full border border-slate-200 dark:border-sky-400/25 px-5 py-2.5 text-xs sm:text-sm font-bold transition-all duration-300 hover:scale-[1.03] bg-slate-100/80 dark:bg-slate-800/80 text-foreground hover:border-blue-500 hover:text-blue-600 dark:hover:text-sky-300 text-center"
                    >
                      {t("Contact Me")}
                    </Link>
                  </motion.div>

                  {/* Interactive Coura Companion Strip + Quick Links */}
                  <motion.div
                    variants={fadeUp}
                    className={`pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 ${layoutMode === "navbar" ? "" : ""}`}
                  >
                    <button
                      type="button"
                      onClick={() => setCouraIdx((prev) => (prev + 1) % COURA_TIPS.length)}
                      className="w-full sm:flex-1 text-left rounded-2xl p-2.5 border border-slate-200/90 dark:border-sky-400/20 bg-slate-50/90 dark:bg-slate-900/70 hover:border-blue-400 dark:hover:border-sky-400/40 transition-all flex items-center gap-3 group"
                    >
                      <img
                        src={couraTip.img}
                        alt="Coura mascot"
                        className="w-10 h-10 object-contain shrink-0 drop-shadow-sm group-hover:scale-110 transition-transform"
                        draggable={false}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-sky-400">
                            Coura
                          </span>
                          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-sky-400/20 text-slate-600 dark:text-slate-300">
                            {couraTip.tag} · Tap
                          </span>
                        </div>
                        <p className="text-[11px] font-medium text-foreground truncate mt-0.5">
                          {couraTip.msg}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      <Link
                        to="/bio"
                        title="Official Links Hub"
                        aria-label="Official Links Hub"
                        className="h-10 px-3 rounded-xl border border-slate-200 dark:border-sky-400/25 bg-slate-50 dark:bg-slate-800/80 flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-sky-300 hover:bg-blue-50 dark:hover:bg-sky-500/15 transition-all hover:scale-105"
                      >
                        <Link2 size={14} />
                        <span>Bio</span>
                      </Link>
                      {[
                        {
                          href: "https://github.com/Couraa0",
                          icon: <Github size={16} />,
                          label: "GitHub",
                        },
                        {
                          href: "https://www.linkedin.com/in/rakha05/",
                          icon: <Linkedin size={16} />,
                          label: "LinkedIn",
                        },
                      ].map((s) => (
                        <a
                          key={s.label}
                          href={s.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={s.label}
                          className="w-10 h-10 rounded-xl border border-slate-200 dark:border-sky-400/25 bg-slate-50 dark:bg-slate-800/80 flex items-center justify-center text-muted-foreground hover:text-blue-600 dark:hover:text-sky-300 hover:border-blue-400 transition-all hover:scale-105"
                        >
                          {s.icon}
                        </a>
                      ))}
                    </div>
                  </motion.div>
                </div>
              </TiltGlassCard>
            </motion.div>

            {/* ═════ RIGHT: HERO SHOWCASE / FLIP QR BANNER ═════ */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease: [0.25, 0.4, 0.25, 1] }}
              className={`flex relative flex-col items-center justify-center order-2 ${
                layoutMode === "navbar"
                  ? "lg:col-span-6"
                  : "w-full max-w-2xl mx-auto mt-6"
              }`}
            >
              <HeroBanner />
            </motion.div>
          </div>
        </div>

        {/* Scroll indicator pill */}
        <div className="absolute bottom-5 left-0 right-0 hidden lg:flex justify-center pointer-events-none z-20">
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 dark:bg-slate-900/85 border border-white dark:border-sky-400/25 shadow-sm text-blue-700 dark:text-sky-300"
          >
            <span className="text-[9px] font-bold tracking-widest uppercase">
              Scroll
            </span>
            <ArrowRight size={12} className="rotate-90" />
          </motion.div>
        </div>
      </section>

      {/* ═══════════════ SKILLS (inline) ═══════════════ */}
      <LazyViewportSection
        fallback={
          <div className="py-12 min-h-[260px] flex items-center justify-center">
            <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-white/95 dark:bg-slate-900/85 border border-white dark:border-sky-400/20 shadow-md">
              <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
              <span className="text-xs text-slate-700 dark:text-slate-200 font-mono">Loading Skills System...</span>
            </div>
          </div>
        }
      >
        <Suspense fallback={null}>
          <Skills />
        </Suspense>
      </LazyViewportSection>

      {/* ═══════════════ FEATURED PROJECTS ═══════════════ */}
      <LazyViewportSection
        fallback={
          <div className="py-12 min-h-[450px] flex items-center justify-center">
            <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-white/95 dark:bg-slate-900/85 border border-white dark:border-sky-400/20 shadow-md">
              <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
              <span className="text-xs text-slate-700 dark:text-slate-200 font-mono">Loading Projects Core...</span>
            </div>
          </div>
        }
      >
        <Suspense fallback={null}>
          <FeaturedProjects />
        </Suspense>
      </LazyViewportSection>

      {/* ═══════════════ ACHIEVEMENTS (Professional & Award) ═══════════════ */}
      <LazyViewportSection
        fallback={
          <div className="py-12 min-h-[400px] flex items-center justify-center">
            <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-white/95 dark:bg-slate-900/85 border border-white dark:border-sky-400/20 shadow-md">
              <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
              <span className="text-xs text-slate-700 dark:text-slate-200 font-mono">Loading Achievements Dossier...</span>
            </div>
          </div>
        }
      >
        <Suspense fallback={null}>
          <HomeAchievements />
        </Suspense>
      </LazyViewportSection>

      {/* ═══════════════ SOCIAL FEED ═══════════════ */}
      <LazyViewportSection
        fallback={
          <div className="py-12 min-h-[420px] flex items-center justify-center">
            <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-white/95 dark:bg-slate-900/85 border border-white dark:border-sky-400/20 shadow-md">
              <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
              <span className="text-xs text-slate-700 dark:text-slate-200 font-mono">Loading Social Feeds...</span>
            </div>
          </div>
        }
      >
        <Suspense fallback={null}>
          <SocialFeed />
        </Suspense>
      </LazyViewportSection>

      {/* ═══════════════ CYBER DECRYPTOR GAME ═══════════════ */}
      <LazyViewportSection
        fallback={
          <div className="py-12 min-h-[460px] flex items-center justify-center">
            <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-white/95 dark:bg-slate-900/85 border border-white dark:border-sky-400/20 shadow-md">
              <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
              <span className="text-xs text-slate-700 dark:text-slate-200 font-mono">INITIALIZING TERMINAL UPLINK...</span>
            </div>
          </div>
        }
      >
        <Suspense fallback={null}>
          <DecryptionGame />
        </Suspense>
      </LazyViewportSection>
    </>
  );
};

export default Index;
