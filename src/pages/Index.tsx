import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Github,
  Link2,
  Linkedin,
  MapPin,
} from "lucide-react";
import { lazy, Suspense } from "react";
import { useTranslation } from "react-i18next";
import { useCVLink } from "@/hooks/useCVLink";
import { SeoMeta } from "@/components/common/SeoMeta";
import { HeroBanner } from "@/components/sections/HeroBanner";
import { HeroProfileFlipCard } from "@/components/sections/HeroProfileFlipCard";
import LazyViewportSection from "@/components/common/LazyViewportSection";
import ScrollSectionConnector, {
  CardPairConnector,
} from "@/components/common/ScrollSectionConnector";
import { SectionBlockSkeleton } from "@/components/skeletons/PageSkeletons";

const FeaturedProjects = lazy(() => import("@/components/sections/FeaturedProjects"));
const Skills = lazy(() => import("@/components/sections/Skills"));
const HomeAchievements = lazy(() => import("@/components/sections/HomeAchievements"));
const SocialFeed = lazy(() => import("@/components/sections/SocialFeed"));
const DecryptionGame = lazy(() => import("@/components/widgets/DecryptionGame"));

const Index = () => {
  const { t } = useTranslation();
  const { cvLink } = useCVLink();

  return (
    <>
      <SeoMeta
        title="Rakha | Portofolio"
        description="Portofolio resmi Muhammad Rakha Syamputra, seorang IT Project Manager dan Software Developer berpengalaman dari Indonesia. Spesialis manajemen proyek IT dan pengembangan aplikasi web modern."
        canonicalPath="/"
        keywords="Muhammad Rakha Syamputra, Rakha Syamputra, IT Project Manager Indonesia, Software Developer Indonesia, Product Manager Portofolio, Web Developer Indonesia"
        ogTitle="Muhammad Rakha Syamputra — IT Project Manager & Software Developer"
        ogDescription="Portofolio resmi Muhammad Rakha Syamputra. Spesialis manajemen proyek teknologi dan pengembangan perangkat lunak modern."
      />

      {/* ═══════════════ EXECUTIVE STUDIO BENTO HERO ═══════════════ */}
      <section className="relative studio-page-ambient pt-[84px] sm:pt-24 lg:pt-[104px] pb-5 sm:pb-12 overflow-hidden">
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

          {/* Main 12-Column Finexy × Monetra Hero Bento Grid (Connected Paired Cards) */}
          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-5 items-stretch">
            {/* LEFT BENTO CARD: 3D Flip Identity & Multi-QR Pass (Tap or Swipe like Bio Hub) */}
            <HeroProfileFlipCard cvLink={cvLink} />

            {/* Card-to-Card Architectural Bridge (Horizontal on Desktop, Vertical Stem on Mobile) */}
            <CardPairConnector desktopSplitPct={50} />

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

      <ScrollSectionConnector variant="converge" />

      {/* ═══════════════ SKILLS ═══════════════ */}
      <LazyViewportSection fallback={<SectionBlockSkeleton variant="skills" />}>
        <Suspense fallback={<SectionBlockSkeleton variant="skills" />}>
          <Skills />
        </Suspense>
      </LazyViewportSection>

      <ScrollSectionConnector direction="ltr" variant="s-curve" />

      {/* ═══════════════ FEATURED PROJECTS ═══════════════ */}
      <LazyViewportSection fallback={<SectionBlockSkeleton variant="projects" />}>
        <Suspense fallback={<SectionBlockSkeleton variant="projects" />}>
          <FeaturedProjects />
        </Suspense>
      </LazyViewportSection>

      <ScrollSectionConnector direction="rtl" variant="loop" />

      {/* ═══════════════ ACHIEVEMENTS ═══════════════ */}
      <LazyViewportSection fallback={<SectionBlockSkeleton variant="achievements" />}>
        <Suspense fallback={<SectionBlockSkeleton variant="achievements" />}>
          <HomeAchievements />
        </Suspense>
      </LazyViewportSection>

      <ScrollSectionConnector direction="ltr" variant="s-curve" />

      {/* ═══════════════ SOCIAL FEED ═══════════════ */}
      <LazyViewportSection fallback={<SectionBlockSkeleton variant="social" />}>
        <Suspense fallback={<SectionBlockSkeleton variant="social" />}>
          <SocialFeed />
        </Suspense>
      </LazyViewportSection>

      <ScrollSectionConnector direction="rtl" variant="loop" />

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
