import { motion, Variants } from "framer-motion";
import { Link, useOutletContext } from "react-router-dom";
import {
  ArrowRight,
  Sparkles,
  Github,
  Linkedin,
  Briefcase,
  Code2,
  Layers,
  BarChart3,
  CheckCircle2,
  Terminal,
  Activity,
  User,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { useState, useEffect, lazy, Suspense } from "react";
import { useTranslation } from "react-i18next";
import { useCVLink } from "@/hooks/useCVLink";
import LazyViewportSection from "@/components/LazyViewportSection";
import Hero3DObject from "@/components/Hero3DObject";
import HeroBentoGrid from "@/components/HeroBentoGrid";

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

const Index = () => {
  const { t, i18n } = useTranslation();
  const { cvLink } = useCVLink();
  const context = useOutletContext<{ layoutMode: string }>();
  const layoutMode = context?.layoutMode || "navbar";

  return (
    <>
      {/* ═══════════════ HERO SECTION (REDESIGNED DUAL-THEME 3D) ═══════════════ */}
      <section className="relative min-h-[92vh] flex flex-col justify-center overflow-hidden pt-28 sm:pt-32 pb-16 bg-background">
        {/* Subtle dot-grid pattern for Daylight Studio / Midnight System */}
        <div className="absolute inset-0 bg-grid opacity-35 pointer-events-none" />

        {/* Ambient Glow Orbs */}
        <div className="absolute top-1/4 right-[12%] w-[320px] sm:w-[500px] h-[320px] sm:h-[500px] rounded-full opacity-20 dark:opacity-30 blur-[120px] pointer-events-none bg-blue-500 dark:bg-cyan-500 animate-float-slow" />
        <div className="absolute bottom-1/4 left-[6%] w-[260px] sm:w-[420px] h-[260px] sm:h-[420px] rounded-full opacity-15 dark:opacity-25 blur-[100px] pointer-events-none bg-amber-500 dark:bg-emerald-500 animate-float" />

        <div className="container mx-auto px-4 sm:px-6 relative z-10 w-full max-w-6xl">
          {/* Main Hero Split Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* ── LEFT: TYPOGRAPHY & ACTIONS ── */}
            <motion.div
              variants={container}
              initial="hidden"
              animate="show"
              className="lg:col-span-7 space-y-5 sm:space-y-6 text-center lg:text-left order-2 lg:order-1"
            >
              {/* Status Badge */}
              <motion.div variants={fadeUp} className="inline-flex items-center justify-center lg:justify-start">
                <span className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold border bg-primary/10 border-primary/25 text-primary shadow-sm shadow-primary/10">
                  <span className="w-2 h-2 rounded-full bg-primary animate-ping" />
                  <span>Status: <strong className="font-bold">Available for Work</strong></span>
                </span>
              </motion.div>

              {/* Bold Dynamic Headline */}
              <motion.div variants={fadeUp}>
                <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-black leading-[1.08] tracking-tight text-foreground uppercase">
                  Muhammad <br />
                  <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500 dark:from-cyan-400 dark:via-teal-300 dark:to-emerald-400 bg-clip-text text-transparent">
                    Rakha Syamputra
                  </span>
                </h1>
              </motion.div>

              {/* Subtitle & Dynamic Roles */}
              <motion.div variants={fadeUp} className="space-y-2">
                <div className="text-base sm:text-xl font-bold text-foreground/90 flex flex-wrap items-center justify-center lg:justify-start gap-2">
                  <span>IT Project Manager</span>
                  <span className="text-primary">•</span>
                  <span className="text-primary">Fullstack AI Developer</span>
                </div>

                <div className="flex justify-center lg:justify-start">
                  <div className="rounded-full px-3.5 py-1 text-xs font-mono font-semibold inline-flex items-center gap-2 bg-muted/60 border border-border/80 text-muted-foreground">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="min-w-[170px] text-left">
                      <TypingRoles roles={typingRoles} />
                    </span>
                  </div>
                </div>
              </motion.div>

              {/* Bio Summary */}
              <motion.p
                variants={fadeUp}
                className="text-xs sm:text-base text-muted-foreground leading-relaxed max-w-xl mx-auto lg:mx-0"
              >
                {t("Hero Description")}
              </motion.p>

              {/* CTA Action Buttons */}
              <motion.div
                variants={fadeUp}
                className="flex flex-col sm:flex-row flex-wrap gap-3 pt-2 justify-center lg:justify-start"
              >
                {/* Explore Projects Button */}
                <Link
                  to="/projects"
                  className="rounded-full px-6 py-3 text-sm font-bold text-white transition-all duration-300 hover:scale-[1.03] shadow-lg shadow-primary/25 inline-flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-600 dark:from-cyan-500 dark:via-teal-500 dark:to-emerald-500"
                >
                  <span>Explore Projects</span>
                  <ArrowRight size={16} />
                </Link>

                {/* Ask Coura AI Button */}
                <button
                  onClick={() => window.dispatchEvent(new CustomEvent("openChatbot"))}
                  className="rounded-full border px-6 py-3 text-sm font-bold transition-all duration-300 hover:scale-[1.03] bg-card/80 hover:bg-muted text-foreground border-border/80 hover:border-primary/50 shadow-sm flex items-center justify-center gap-2 group"
                >
                  <Sparkles size={16} className="text-primary group-hover:rotate-12 transition-transform" />
                  <span>Ask Coura AI</span>
                </button>

                {/* Resume Link */}
                <a
                  href={cvLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border px-5 py-3 text-sm font-semibold transition-all duration-300 hover:scale-[1.03] bg-transparent text-muted-foreground hover:text-foreground border-border/70 flex items-center justify-center gap-2"
                >
                  <Briefcase size={15} />
                  <span>{t("Resume")}</span>
                </a>
              </motion.div>

              {/* Social Links */}
              <motion.div
                variants={fadeUp}
                className="flex items-center gap-3 pt-2 justify-center lg:justify-start"
              >
                {[
                  {
                    href: "https://github.com/Couraa0",
                    icon: <Github size={17} />,
                    label: "GitHub",
                  },
                  {
                    href: "https://www.linkedin.com/in/rakha05/",
                    icon: <Linkedin size={17} />,
                    label: "LinkedIn",
                  },
                ].map((s, i) => (
                  <a
                    key={i}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="w-10 h-10 rounded-full border border-border/80 bg-card/60 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-all duration-300 hover:scale-105"
                  >
                    {s.icon}
                  </a>
                ))}
              </motion.div>
            </motion.div>

            {/* ── RIGHT: 3D INTERACTIVE HERO OBJECT (CANVAS) ── */}
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="lg:col-span-5 flex items-center justify-center order-1 lg:order-2"
            >
              <Hero3DObject />
            </motion.div>
          </div>

          {/* ── HERO BOTTOM BENTO METRIC CARDS ── */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="mt-12 sm:mt-16 w-full"
          >
            <HeroBentoGrid />
          </motion.div>
        </div>
      </section>

      {/* ═══════════════ SKILLS (inline) ═══════════════ */}
      <LazyViewportSection
        fallback={
          <div className="py-24 border-t border-border/30 min-h-[300px] flex items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="w-6 h-6 animate-spin text-blue-500/50" />
              <span className="text-xs text-muted-foreground/60 font-mono">Loading Skills System...</span>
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
          <div className="py-24 border-t border-border/30 min-h-[650px] flex items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="w-6 h-6 animate-spin text-blue-500/50" />
              <span className="text-xs text-muted-foreground/60 font-mono">Loading Projects Core...</span>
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
          <div className="py-24 border-t border-border/30 min-h-[550px] flex items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="w-6 h-6 animate-spin text-blue-500/50" />
              <span className="text-xs text-muted-foreground/60 font-mono">Loading Achievements Dossier...</span>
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
          <div className="py-24 border-t border-border/30 min-h-[600px] flex items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="w-6 h-6 animate-spin text-blue-500/50" />
              <span className="text-xs text-muted-foreground/60 font-mono">Loading Social Feeds...</span>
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
          <div className="py-24 border-t border-border/30 min-h-[700px] flex items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="w-6 h-6 animate-spin text-emerald-500/30" />
              <span className="text-xs text-emerald-500/40 font-mono">INITIALIZING TERMINAL UPLINK...</span>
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
