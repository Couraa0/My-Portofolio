import { motion, AnimatePresence } from "framer-motion";
import {
  Briefcase,
  MapPin,
  Calendar,
  ChevronRight,
  Trophy,
  Sparkles,
  Building2,
  ArrowRight,
  Award,
  CheckCircle2,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import AnimatedSection from "@/components/common/AnimatedSection";
import SectionHeader from "@/components/common/SectionHeader";
import ScrollSectionConnector, {
  CardPairConnector,
} from "@/components/common/ScrollSectionConnector";
import { SplitDeckSkeleton } from "@/components/skeletons/PageSkeletons";
import { useEffect, useState } from "react";
import {
  getExperiences,
  getCompetitions,
  type Experience as DBExp,
  type Competition,
} from "@/lib/supabase";

interface Experience {
  id: string;
  company: string;
  role: string;
  period: string;
  location: string;
  logo?: string;
  description: string[];
  tools?: string[];
  competitions?: Competition[];
}

function adaptExp(e: DBExp): Experience {
  return {
    id: e.id!,
    company: e.company,
    role: e.role,
    period: e.period,
    location: e.location,
    logo: e.logo_url,
    description: e.description || [],
    tools: e.tools,
    competitions: e.competitions || [],
  };
}

interface FlattenedCompetition {
  id: string;
  parentExperienceId: string;
  title: string;
  role: string;
  award: string;
  project: string;
  skills: string[];
  what_was_built: string;
  impact_achievements: string[];
  period: string;
  logo?: string;
}

const ExperienceComponent = () => {
  const { t, i18n } = useTranslation();
  const isID = i18n.language?.startsWith("id");
  const [careerExperiences, setCareerExperiences] = useState<Experience[]>([]);
  const [flattenedCompetitions, setFlattenedCompetitions] = useState<FlattenedCompetition[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCareerIndex, setActiveCareerIndex] = useState<number | null>(0);
  const [activeCompIndex, setActiveCompIndex] = useState<number | null>(0);

  useEffect(() => {
    Promise.all([getExperiences(), getCompetitions()])
      .then(([expData, compData]) => {
        const expMapped = expData.map(adaptExp);
        setCareerExperiences(expMapped);

        const flatComps: FlattenedCompetition[] = compData.map((c) => ({
          id: c.id!,
          parentExperienceId: "",
          title: c.title,
          role: c.role,
          award: c.award,
          project: c.project,
          skills: c.skills || [],
          what_was_built: c.what_was_built || "",
          impact_achievements: c.impact_achievements || [],
          period: c.period,
          logo: c.logo_url,
        }));
        setFlattenedCompetitions(flatComps);

        if (expMapped.length > 0) setActiveCareerIndex(0);
        if (flatComps.length > 0) setActiveCompIndex(0);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const handleSelectCareer = (idx: number) => {
    const isDesktop = typeof window !== "undefined" && window.innerWidth >= 1024;
    setActiveCareerIndex((prev) => (isDesktop ? idx : prev === idx ? null : idx));
  };

  const handleSelectComp = (idx: number) => {
    const isDesktop = typeof window !== "undefined" && window.innerWidth >= 1024;
    setActiveCompIndex((prev) => (isDesktop ? idx : prev === idx ? null : idx));
  };

  return (
    <section
      id="experience"
      className="studio-page-ambient pt-[84px] sm:pt-24 lg:pt-[104px] pb-8 sm:pb-16 relative z-10 overflow-x-hidden text-left"
    >
      <div className="container mx-auto px-3.5 sm:px-6 max-w-6xl relative z-10">
        <SectionHeader
          icon={<Briefcase size={18} />}
          title={t("Experience")}
          subtitle={t("Experience Subtitle")}
          mascotSrc="/Coura - Peace.webp"
          mascotAlt="Coura mascot celebrating"
          className="mb-4 sm:mb-7"
        />

        {loading && <SplitDeckSkeleton rows={4} heightClass="lg:h-[540px]" />}

        {error && !loading && (
          <div className="studio-bento-card flex flex-col items-center justify-center gap-3 py-10 text-center p-6 max-w-xl mx-auto">
            <p className="text-xs sm:text-sm text-muted-foreground m-0">
              Riwayat pengalaman lengkap dapat dilihat melalui LinkedIn atau halaman Kontak.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <a
                href="https://www.linkedin.com/in/rakha05"
                target="_blank"
                rel="noopener noreferrer"
                className="studio-btn-obsidian px-4 py-2 text-xs"
              >
                <span>Lihat LinkedIn</span>
                <ArrowRight size={13} />
              </a>
              <Link to="/contact" className="studio-btn-secondary px-4 py-2 text-xs">
                <span>Hubungi Rakha</span>
              </Link>
            </div>
          </div>
        )}

        {!loading && !error && (
          <div className="space-y-3 sm:space-y-5">
            {/* === SECTION 1: PROFESSIONAL EXPERIENCE (SYMMETRICAL 2-COLUMN BENTO) === */}
            {careerExperiences.length > 0 && (
              <AnimatedSection>
                <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
                  {/* Left Column: Enclosed Bento Card with Internal Scroll */}
                  <div className="lg:col-span-5 studio-bento-card p-3 sm:p-5 flex flex-col lg:h-[540px]">
                    <div className="flex items-center justify-between gap-2 pb-2.5 sm:pb-3 mb-2.5 sm:mb-3 border-b border-border shrink-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-[9px] sm:rounded-[10px] bg-secondary border border-border flex items-center justify-center shrink-0">
                          <Sparkles size={12} style={{ color: "var(--p-accent)" }} />
                        </span>
                        <span className="font-heading text-xs sm:text-[13.5px] font-extrabold text-foreground truncate">
                          {isID ? "Karier Profesional" : "Career Roles"}
                        </span>
                      </div>
                      <span className="px-2 sm:px-2.5 py-0.5 rounded-full text-[10.5px] sm:text-[11px] font-semibold studio-badge-accent shrink-0">
                        {careerExperiences.length} {isID ? "Peran" : "Roles"}
                      </span>
                    </div>

                    <div className="flex-1 min-h-0 lg:overflow-y-auto studio-bento-scroll lg:pr-1 space-y-2 sm:space-y-2.5">
                      {careerExperiences.map((exp, idx) => {
                        const isActive = activeCareerIndex === idx;

                        return (
                          <div key={exp.id} className="w-full">
                            <div
                              onClick={() => handleSelectCareer(idx)}
                              className={`group relative p-2.5 sm:p-3.5 rounded-[14px] sm:rounded-[18px] border transition-all duration-200 cursor-pointer flex flex-col ${
                                isActive
                                  ? "bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)] border-transparent shadow-sm"
                                  : "studio-subcard hover:border-foreground/20"
                              }`}
                            >
                              <div className="flex items-center gap-2.5 sm:gap-3">
                                <div className="flex-shrink-0 w-9 h-9 sm:w-11 sm:h-11 rounded-[10px] sm:rounded-[13px] bg-white flex items-center justify-center p-1 sm:p-1.5 border border-[#ebecef] overflow-hidden">
                                  {exp.logo ? (
                                    <img
                                      src={exp.logo}
                                      alt={exp.company}
                                      className="object-contain w-full h-full"
                                      loading="lazy"
                                    />
                                  ) : (
                                    <Briefcase className="text-zinc-500 w-4 h-4" />
                                  )}
                                </div>

                                <div className="min-w-0 flex-1 text-left space-y-0.5">
                                  <div
                                    className={`inline-flex items-center gap-1 text-[10px] sm:text-[10.5px] font-semibold ${
                                      isActive ? "opacity-80" : "text-muted-foreground"
                                    }`}
                                  >
                                    <Calendar size={9.5} className="shrink-0" />
                                    <span className="truncate">{exp.period}</span>
                                  </div>
                                  <h4 className="font-heading font-bold text-xs sm:text-[13.5px] leading-snug break-words m-0">
                                    {exp.role}
                                  </h4>
                                  <div
                                    className={`text-[11px] sm:text-[11.5px] font-medium flex flex-wrap items-center gap-x-1.5 gap-y-0.5 ${
                                      isActive ? "opacity-85" : "text-muted-foreground"
                                    }`}
                                  >
                                    <span className="font-semibold flex items-center gap-1 truncate">
                                      <Building2 size={10.5} className="shrink-0" />
                                      <span className="truncate">{exp.company}</span>
                                    </span>
                                    {exp.location && (
                                      <>
                                        <span className="opacity-50 hidden sm:inline">•</span>
                                        <span className="hidden sm:flex items-center gap-0.5 truncate">
                                          <MapPin size={10} className="shrink-0" />
                                          <span className="truncate">{exp.location}</span>
                                        </span>
                                      </>
                                    )}
                                  </div>
                                </div>

                                <ChevronRight
                                  size={14}
                                  className={`shrink-0 transition-transform duration-200 ${
                                    isActive
                                      ? "rotate-90 lg:rotate-0 opacity-100"
                                      : "opacity-45 group-hover:opacity-100"
                                  }`}
                                />
                              </div>
                            </div>

                            {/* Mobile Inline Accordion Detail */}
                            <AnimatePresence initial={false}>
                              {isActive && careerExperiences[idx] && (
                                <motion.div
                                  key={`career-mobile-${exp.id}`}
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: "auto" }}
                                  exit={{ opacity: 0, height: 0 }}
                                  transition={{ duration: 0.24 }}
                                  className="lg:hidden overflow-hidden"
                                >
                                  <div className="mt-1.5 p-3 rounded-[14px] bg-card border border-border">
                                    <RoleDetailCard exp={exp} isMobile />
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        );
                      })}
                    </div>

                    <div className="hidden lg:flex items-center justify-between pt-3 mt-2.5 border-t border-border text-[11px] text-muted-foreground shrink-0">
                      <span>
                        {isID ? "Pilih peran untuk melihat detail" : "Select a role to inspect details"}
                      </span>
                      <span className="font-mono font-semibold text-foreground">
                        {String((activeCareerIndex ?? 0) + 1).padStart(2, "0")} /{" "}
                        {String(careerExperiences.length).padStart(2, "0")}
                      </span>
                    </div>
                  </div>

                    {/* Right Column: Identical Height Desktop Role Inspector Bento Card */}
                    <CardPairConnector desktopSplitPct={41.67} hideMobileStem />
                  <div className="hidden lg:flex lg:col-span-7 studio-bento-card p-5 sm:p-6 flex-col lg:h-[540px]">
                    <AnimatePresence mode="wait">
                      {activeCareerIndex !== null && careerExperiences[activeCareerIndex] ? (
                        <motion.div
                          key={`work-console-${activeCareerIndex}`}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.2 }}
                          className="flex flex-col h-full min-h-0"
                        >
                          <RoleDetailCard exp={careerExperiences[activeCareerIndex]} />
                        </motion.div>
                      ) : (
                        <div className="h-full flex flex-col items-center justify-center text-center p-6 text-muted-foreground">
                          <Briefcase size={30} className="mb-2.5 opacity-40" />
                          <span className="font-heading font-bold text-sm text-foreground mb-1">
                            {isID ? "Pilih Peran Karier" : "Select a Career Role"}
                          </span>
                          <span className="text-xs text-muted-foreground max-w-xs">
                            {isID
                              ? "Klik salah satu peran di sisi kiri untuk melihat tanggung jawab dan teknologi yang digunakan."
                              : "Click any role on the left to inspect responsibilities, deliverables, and tools."}
                          </span>
                        </div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </AnimatedSection>
            )}

            {/* === SECTION 2: COMPETITIVE EXPERIENCE (SYMMETRICAL 2-COLUMN BENTO) === */}
            {flattenedCompetitions.length > 0 && (
              <>
                <ScrollSectionConnector variant="converge" />
                <div className="space-y-3.5 sm:space-y-5">
                <AnimatedSection>
                  <div className="flex items-center justify-between gap-2 flex-nowrap">
                    <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                      <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-[11px] sm:rounded-[13px] bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)] flex items-center justify-center shrink-0">
                        <Trophy size={14} />
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-heading text-[15px] sm:text-xl font-extrabold text-foreground leading-tight truncate m-0">
                          {t("Competitive Experience") || "Competitive Experience"}
                        </h3>
                        <p className="text-[11px] sm:text-xs text-muted-foreground line-clamp-1 m-0">
                          {isID
                            ? "Rekam jejak kompetisi teknologi, inovasi produk, dan penghargaan nasional"
                            : "National hackathons, product innovation challenges, and competitive awards"}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10.5px] sm:text-xs font-semibold px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full studio-badge-accent shrink-0">
                      {flattenedCompetitions.length} <span className="hidden sm:inline">Milestones</span>
                    </span>
                  </div>
                </AnimatedSection>

                <AnimatedSection delay={0.04}>
                  <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
                    {/* Left Column: Enclosed Bento Card with Internal Scroll (Never Chopped Mid-Air) */}
                    <div className="lg:col-span-5 studio-bento-card p-3 sm:p-5 flex flex-col lg:h-[540px]">
                      <div className="flex items-center justify-between gap-2 pb-2.5 sm:pb-3 mb-2.5 sm:mb-3 border-b border-border shrink-0">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-[9px] sm:rounded-[10px] bg-secondary border border-border flex items-center justify-center shrink-0">
                            <Trophy size={12} style={{ color: "var(--p-accent)" }} />
                          </span>
                          <span className="font-heading text-xs sm:text-[13.5px] font-extrabold text-foreground truncate">
                            {isID ? "Daftar Kompetisi" : "Competition Milestones"}
                          </span>
                        </div>
                        <span className="px-2 sm:px-2.5 py-0.5 rounded-full text-[10.5px] sm:text-[11px] font-semibold bg-secondary border border-border text-muted-foreground shrink-0">
                          {flattenedCompetitions.length} {isID ? "Rekor" : "Records"}
                        </span>
                      </div>

                      <div className="flex-1 min-h-0 lg:overflow-y-auto studio-bento-scroll lg:pr-1 space-y-2 sm:space-y-2.5">
                        {flattenedCompetitions.map((comp, idx) => {
                          const isActive = activeCompIndex === idx;

                          return (
                            <div key={comp.id} className="w-full">
                              <div
                                onClick={() => handleSelectComp(idx)}
                                className={`group relative p-2.5 sm:p-3.5 rounded-[14px] sm:rounded-[18px] border transition-all duration-200 cursor-pointer flex flex-col w-full min-w-0 ${
                                  isActive
                                    ? "bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)] border-transparent shadow-sm"
                                    : "studio-subcard hover:border-foreground/20"
                                }`}
                              >
                                <div className="flex items-center gap-2.5 sm:gap-3">
                                  <div className="flex-shrink-0 w-9 h-9 sm:w-11 sm:h-11 rounded-[10px] sm:rounded-[13px] bg-white flex items-center justify-center border border-[#ebecef] overflow-hidden p-1">
                                    {comp.logo ? (
                                      <img
                                        src={comp.logo}
                                        alt={comp.title}
                                        className="object-contain w-full h-full rounded-[7px]"
                                        loading="lazy"
                                      />
                                    ) : (
                                      <Trophy className="text-amber-500 w-4 h-4" />
                                    )}
                                  </div>

                                  <div className="min-w-0 flex-1 text-left">
                                    <span
                                      className={`text-[10px] sm:text-[10.5px] font-semibold block mb-0.5 ${
                                        isActive ? "opacity-80" : "text-muted-foreground"
                                      }`}
                                    >
                                      {comp.period}
                                    </span>
                                    <h4 className="font-heading font-bold text-xs sm:text-[13.5px] leading-snug break-words m-0">
                                      {comp.role}
                                    </h4>
                                    <p
                                      className={`text-[11px] sm:text-[11.5px] mt-0.5 font-medium leading-snug line-clamp-1 m-0 ${
                                        isActive ? "opacity-85" : "text-muted-foreground"
                                      }`}
                                    >
                                      {comp.title}
                                    </p>
                                  </div>

                                  <ChevronRight
                                    size={14}
                                    className={`shrink-0 transition-transform duration-200 ${
                                      isActive
                                        ? "rotate-90 lg:rotate-0 opacity-100"
                                        : "opacity-45 group-hover:opacity-100"
                                    }`}
                                  />
                                </div>

                                <div className="flex flex-wrap gap-1.5 mt-2">
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[9.5px] sm:text-[10.5px] font-semibold inline-flex items-center gap-1 ${
                                      isActive
                                        ? "bg-white/15 text-current"
                                        : "studio-badge-accent"
                                    }`}
                                  >
                                    <span>🏆</span>
                                    <span className="truncate">{comp.award}</span>
                                  </span>
                                </div>
                              </div>

                              {/* Mobile Inline Accordion */}
                              <AnimatePresence initial={false}>
                                {isActive && flattenedCompetitions[idx] && (
                                  <motion.div
                                    key={`comp-mobile-${comp.id}`}
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    exit={{ opacity: 0, height: 0 }}
                                    transition={{ duration: 0.24 }}
                                    className="lg:hidden overflow-hidden w-full"
                                  >
                                    <div className="mt-1.5 p-3 rounded-[14px] bg-card border border-border">
                                      <CompetitionDetailCard comp={comp} isMobile />
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          );
                        })}
                      </div>

                      <div className="hidden lg:flex items-center justify-between pt-3 mt-2.5 border-t border-border text-[11px] text-muted-foreground shrink-0">
                        <span>
                          {isID
                            ? "Pilih kompetisi untuk melihat pencapaian"
                            : "Select a milestone to inspect impact"}
                        </span>
                        <span className="font-mono font-semibold text-foreground">
                          {String((activeCompIndex ?? 0) + 1).padStart(2, "0")} /{" "}
                          {String(flattenedCompetitions.length).padStart(2, "0")}
                        </span>
                      </div>
                    </div>

                    {/* Right Column: Identical Height Desktop Competition Inspector Bento Card */}
                    <CardPairConnector desktopSplitPct={41.67} hideMobileStem />
                    <div className="hidden lg:flex lg:col-span-7 studio-bento-card p-5 sm:p-6 flex-col lg:h-[540px]">
                      <AnimatePresence mode="wait">
                        {activeCompIndex !== null && flattenedCompetitions[activeCompIndex] ? (
                          <motion.div
                            key={`comp-console-${activeCompIndex}`}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.2 }}
                            className="flex flex-col h-full min-h-0"
                          >
                            <CompetitionDetailCard
                              comp={flattenedCompetitions[activeCompIndex]}
                            />
                          </motion.div>
                        ) : (
                          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-muted-foreground">
                            <Trophy size={30} className="mb-2.5 opacity-40" />
                            <span className="font-heading font-bold text-sm text-foreground mb-1">
                              {isID ? "Pilih Kompetisi" : "Select a Competition Milestone"}
                            </span>
                            <span className="text-xs text-muted-foreground max-w-xs">
                              {isID
                                ? "Klik salah satu kompetisi di kiri untuk membaca solusi yang dibangun dan dampaknya."
                                : "Click any milestone on the left to inspect what was built and key outcomes."}
                            </span>
                          </div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </AnimatedSection>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

const RoleDetailCard = ({
  exp,
  isMobile = false,
}: {
  exp: Experience;
  isMobile?: boolean;
}) => {
  return (
    <div className={`flex flex-col text-left w-full min-w-0 ${isMobile ? "space-y-3.5" : "h-full min-h-0"}`}>
      {/* Pinned Header */}
      <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-border shrink-0">
        <div className="space-y-1 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold studio-badge-accent">
              <Calendar size={11} />
              <span>{exp.period}</span>
            </span>
            {exp.location && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-secondary border border-border text-muted-foreground">
                <MapPin size={10} />
                <span>{exp.location}</span>
              </span>
            )}
          </div>
          <h3 className="font-heading text-base sm:text-lg font-extrabold text-foreground leading-snug pt-0.5 m-0">
            {exp.role}
          </h3>
          <p className="text-xs sm:text-[13px] font-semibold text-muted-foreground m-0">
            {exp.company}
          </p>
        </div>

        {exp.logo && !isMobile && (
          <div className="w-11 h-11 rounded-[14px] bg-white border border-[#ebecef] p-1.5 flex items-center justify-center shrink-0">
            <img src={exp.logo} alt={exp.company} className="w-full h-full object-contain" />
          </div>
        )}
      </div>

      {/* Scrollable Body on Desktop, Natural Flow on Mobile */}
      <div
        className={
          isMobile
            ? "space-y-2"
            : "flex-1 min-h-0 overflow-y-auto studio-bento-scroll pr-1.5 py-3.5 space-y-2.5"
        }
      >
        <h4 className="text-[11px] font-bold text-muted-foreground tracking-wide m-0">
          Key Responsibilities &amp; Impact
        </h4>
        <div className="space-y-2">
          {exp.description?.map((desc, i) => (
            <div
              key={i}
              className="studio-subcard p-3 flex gap-2.5 items-start text-xs sm:text-[13px] text-foreground leading-relaxed"
            >
              <CheckCircle2 size={14} className="shrink-0 mt-0.5 text-emerald-500" />
              <span className="min-w-0 flex-1 break-words">{desc}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Pinned Footer */}
      {exp.tools && exp.tools.length > 0 && (
        <div className="pt-3 border-t border-border shrink-0">
          <h4 className="text-[11px] font-bold text-muted-foreground tracking-wide mb-2">
            Tools &amp; Stack
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {exp.tools.map((tool) => (
              <span
                key={tool}
                className="px-2.5 py-1 text-[11px] font-semibold bg-secondary text-foreground border border-border rounded-full"
              >
                {tool}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const CompetitionDetailCard = ({
  comp,
  isMobile = false,
}: {
  comp: FlattenedCompetition;
  isMobile?: boolean;
}) => {
  return (
    <div className={`flex flex-col text-left w-full min-w-0 ${isMobile ? "space-y-3.5" : "h-full min-h-0"}`}>
      {/* Pinned Header */}
      <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-border shrink-0">
        <div className="space-y-1 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold studio-badge-accent">
              <span>🏆</span>
              <span>{comp.award}</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-secondary border border-border text-muted-foreground">
              {comp.period}
            </span>
          </div>
          <h3 className="font-heading text-base sm:text-lg font-extrabold text-foreground leading-snug pt-0.5 m-0">
            {comp.role}
          </h3>
          <p className="text-xs sm:text-[13px] font-semibold text-muted-foreground m-0">
            {comp.title}
          </p>
        </div>

        {comp.logo && !isMobile && (
          <div className="w-11 h-11 rounded-[14px] bg-white border border-[#ebecef] p-1 flex items-center justify-center shrink-0 overflow-hidden">
            <img
              src={comp.logo}
              alt={comp.title}
              className="w-full h-full object-contain rounded-[10px]"
            />
          </div>
        )}
      </div>

      {/* Scrollable Body on Desktop, Natural Flow on Mobile */}
      <div
        className={
          isMobile
            ? "space-y-3"
            : "flex-1 min-h-0 overflow-y-auto studio-bento-scroll pr-1.5 py-3.5 space-y-3.5"
        }
      >
        {comp.what_was_built && (
          <div className="space-y-1.5 min-w-0">
            <h4 className="text-[11px] font-bold text-muted-foreground tracking-wide flex items-center gap-1.5 m-0">
              <Sparkles size={12} style={{ color: "var(--p-accent)" }} />
              <span>What Was Built</span>
            </h4>
            <div className="studio-subcard p-3 sm:p-3.5 text-xs sm:text-[13px] leading-relaxed text-foreground break-words">
              {comp.what_was_built}
            </div>
          </div>
        )}

        {comp.impact_achievements && comp.impact_achievements.length > 0 && (
          <div className="space-y-1.5 min-w-0">
            <h4 className="text-[11px] font-bold text-muted-foreground tracking-wide flex items-center gap-1.5 m-0">
              <Award size={12} style={{ color: "var(--p-accent)" }} />
              <span>Impact &amp; Achievements</span>
            </h4>
            <div className="space-y-2">
              {comp.impact_achievements.map((item, i) => (
                <div
                  key={i}
                  className="studio-subcard p-3 flex gap-2.5 items-start text-xs sm:text-[13px] text-foreground leading-relaxed"
                >
                  <CheckCircle2 size={14} className="shrink-0 mt-0.5 text-emerald-500" />
                  <span className="break-words min-w-0 flex-1">{item}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Pinned Footer */}
      {comp.skills && comp.skills.length > 0 && (
        <div className="pt-3 border-t border-border min-w-0 shrink-0">
          <h4 className="text-[11px] font-bold text-muted-foreground tracking-wide mb-2">
            Skills Applied
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {comp.skills.map((skill) => (
              <span
                key={skill}
                className="px-2.5 py-1 text-[11px] font-semibold bg-secondary text-foreground border border-border rounded-full"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ExperienceComponent;
