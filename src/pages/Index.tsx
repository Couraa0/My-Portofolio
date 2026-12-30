import { motion, Variants } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Download,
  Github,
  Link2,
  Linkedin,
  MapPin,
  Sparkles,
} from "lucide-react";
import { useState, useEffect, lazy, Suspense } from "react";
import { useTranslation } from "react-i18next";
import { Helmet } from "react-helmet-async";
import { useCVLink } from "@/hooks/useCVLink";
import { HeroBanner } from "@/components/sections/HeroBanner";
import LazyViewportSection from "@/components/common/LazyViewportSection";
import { SectionBlockSkeleton } from "@/components/skeletons/PageSkeletons";

const FeaturedProjects = lazy(() => import("@/components/sections/FeaturedProjects"));
const Skills = lazy(() => import("@/components/sections/Skills"));
const HomeAchievements = lazy(() => import("@/components/sections/HomeAchievements"));
const SocialFeed = lazy(() => import("@/components/sections/SocialFeed"));
const DecryptionGame = lazy(() => import("@/components/widgets/DecryptionGame"));

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
  },
};

const typingRoles = [
  "IT Project Manager",
  "Product Manager",
  "Software Developer",
  "Fullstack Developer",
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
        className="inline-block w-[2px] h-[13px] bg-current ml-0.5 align-middle"
        style={{
          animation: "blink 1s step-end infinite",
        }}
      />
    </>
  );
};

const Index = () => {
  const { t, i18n } = useTranslation();
  const isID = i18n.language?.startsWith("id");
  const { cvLink } = useCVLink();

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

  return (
    <>
      <Helmet>
        <title>Rakha | Portofolio</title>
        <meta
          name="description"
          content="Portofolio resmi Muhammad Rakha Syamputra, seorang IT Project Manager dan Software Developer berpengalaman dari Indonesia. Spesialis manajemen proyek IT dan pengembangan aplikasi web modern."
        />
        <link rel="canonical" href="https://mrakha.my.id/" />
        <meta
          property="og:title"
          content="Muhammad Rakha Syamputra — IT Project Manager & Software Developer"
        />
        <meta
          property="og:description"
          content="Portofolio resmi Muhammad Rakha Syamputra. Spesialis manajemen proyek teknologi dan pengembangan perangkat lunak modern."
        />
        <meta property="og:url" content="https://mrakha.my.id/" />
      </Helmet>

      {/* ═══════════════ EXECUTIVE STUDIO BENTO HERO ═══════════════ */}
      <section className="relative studio-page-ambient pt-[64px] sm:pt-24 lg:pt-[104px] pb-5 sm:pb-12 bg-background overflow-hidden">
        <div className="container mx-auto px-3.5 sm:px-6 max-w-6xl relative z-10 w-full">
          {/* Editorial Studio Top Status Strip (Single Horizontal Row on Mobile) */}
          <div className="flex items-center justify-between gap-1.5 sm:gap-2.5 mb-3 sm:mb-4 flex-nowrap">
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <span className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full px-2.5 sm:px-3 py-1 text-[10.5px] sm:text-[11.5px] font-semibold bg-card border border-border shadow-2xs text-foreground truncate">
                <span className="relative flex h-1.5 w-1.5 sm:h-2 sm:w-2 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 sm:h-2 sm:w-2 bg-emerald-500" />
                </span>
                <span className="truncate">{t("Available for Work")}</span>
              </span>

              <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-medium bg-card border border-border text-muted-foreground shrink-0">
                <MapPin size={12} style={{ color: "var(--p-accent)" }} />
                <span>Bekasi, Indonesia</span>
              </span>
            </div>

            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              <a
                href="https://github.com/Couraa0"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="inline-flex items-center justify-center gap-1.5 rounded-full w-7 h-7 sm:w-auto sm:h-auto sm:px-3 sm:py-1 text-[11.5px] font-semibold bg-card hover:bg-[var(--p-obsidian)] text-foreground hover:text-[var(--p-obsidian-on)] border border-border transition-colors"
              >
                <Github size={12.5} />
                <span className="hidden sm:inline">GitHub</span>
              </a>
              <a
                href="https://www.linkedin.com/in/rakha05/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="inline-flex items-center justify-center gap-1.5 rounded-full w-7 h-7 sm:w-auto sm:h-auto sm:px-3 sm:py-1 text-[11.5px] font-semibold bg-card hover:bg-[var(--p-obsidian)] text-foreground hover:text-[var(--p-obsidian-on)] border border-border transition-colors"
              >
                <Linkedin size={12.5} />
                <span className="hidden sm:inline">LinkedIn</span>
              </a>
              <Link
                to="/bio"
                className="inline-flex items-center gap-1 rounded-full px-2.5 sm:px-3 py-1 text-[10.5px] sm:text-[11.5px] font-semibold studio-badge-accent transition-transform hover:-translate-y-0.5 whitespace-nowrap"
              >
                <Link2 size={11.5} />
                <span>Bio</span>
              </Link>
            </div>
          </div>

          {/* Main 12-Column Finexy × Monetra Hero Bento Grid (Symmetrical Desktop Height) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-5 items-stretch">
            {/* LEFT BENTO CARD: Editorial Identity, CTAs & Nested Snapshot Tiles */}
            <motion.div
              variants={container}
              initial="hidden"
              animate="show"
              className="lg:col-span-6 h-full studio-bento-card p-4 sm:p-6 lg:p-7 flex flex-col justify-between gap-3.5 sm:gap-5 text-left relative overflow-hidden"
            >
              <div className="space-y-2.5 sm:space-y-4">
                {/* Top Eyebrow + Typing Role Pill + Floating Coura Mascot */}
                <motion.div
                  variants={fadeUp}
                  className="flex items-center justify-between gap-2.5"
                >
                  <div className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full px-2.5 sm:px-3 py-0.5 sm:py-1 text-[11px] sm:text-xs font-semibold bg-secondary border border-border text-foreground">
                    <span
                      className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full shrink-0"
                      style={{ backgroundColor: "var(--p-accent)" }}
                    />
                    <span className="min-w-[132px] sm:min-w-[140px] text-left text-[10.5px] sm:text-[11.5px] font-semibold">
                      <TypingRoles roles={typingRoles} />
                    </span>
                  </div>

                  <motion.img
                    src="/Coura - Halo.webp"
                    alt="Coura mascot waving hello"
                    className="w-9 sm:w-12 h-auto drop-shadow-sm select-none shrink-0"
                    loading="lazy"
                    animate={{ y: [0, -3, 0], rotate: [0, 3, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    draggable={false}
                  />
                </motion.div>

                {/* Main Editorial Headline (Balanced Executive Scale) */}
                <motion.div variants={fadeUp}>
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
                  variants={fadeUp}
                  className="text-[11.5px] sm:text-[13.5px] text-muted-foreground leading-relaxed m-0"
                >
                  {t("Hero Description")}
                </motion.p>

                {/* Finexy Capsule CTA Row */}
                <motion.div
                  variants={fadeUp}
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
              <motion.div variants={fadeUp} className="pt-3 sm:pt-3.5 border-t border-border space-y-2">
                <div className="flex items-center justify-between text-[10.5px] sm:text-[11px] font-semibold text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Sparkles size={11} style={{ color: "var(--p-accent)" }} />
                    <span>{isID ? "Ringkasan Profil" : "Profile Snapshot"}</span>
                  </span>
                  <Link
                    to="/about"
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
                        item.isHighlight
                          ? "studio-accent-card"
                          : "studio-subcard"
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
                            item.isHighlight
                              ? "opacity-95"
                              : "text-emerald-600 dark:text-emerald-400"
                          }`}
                        >
                          ● {item.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </motion.div>

            {/* RIGHT BENTO CARD: Portfolio & Achievement Carousel Showcase */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 flex h-full"
            >
              <HeroBanner />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══════════════ SKILLS ═══════════════ */}
      <LazyViewportSection fallback={<SectionBlockSkeleton variant="skills" />}>
        <Suspense fallback={<SectionBlockSkeleton variant="skills" />}>
          <Skills />
        </Suspense>
      </LazyViewportSection>

      {/* ═══════════════ FEATURED PROJECTS ═══════════════ */}
      <LazyViewportSection fallback={<SectionBlockSkeleton variant="projects" />}>
        <Suspense fallback={<SectionBlockSkeleton variant="projects" />}>
          <FeaturedProjects />
        </Suspense>
      </LazyViewportSection>

      {/* ═══════════════ ACHIEVEMENTS ═══════════════ */}
      <LazyViewportSection fallback={<SectionBlockSkeleton variant="achievements" />}>
        <Suspense fallback={<SectionBlockSkeleton variant="achievements" />}>
          <HomeAchievements />
        </Suspense>
      </LazyViewportSection>

      {/* ═══════════════ SOCIAL FEED ═══════════════ */}
      <LazyViewportSection fallback={<SectionBlockSkeleton variant="social" />}>
        <Suspense fallback={<SectionBlockSkeleton variant="social" />}>
          <SocialFeed />
        </Suspense>
      </LazyViewportSection>

      {/* ═══════════════ INTERACTIVE DECRYPTOR SANDBOX ═══════════════ */}
      <LazyViewportSection fallback={<SectionBlockSkeleton variant="terminal" />}>
        <Suspense fallback={<SectionBlockSkeleton variant="terminal" />}>
          <DecryptionGame />
        </Suspense>
      </LazyViewportSection>
    </>
  );
};

export default Index;
