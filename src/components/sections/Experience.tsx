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
  const { t } = useTranslation();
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

  return (
    <section
      id="experience"
      className="pt-24 sm:pt-28 pb-16 sm:pb-24 bg-background relative z-10 overflow-x-hidden text-left"
    >
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
        <SectionHeader
          icon={<Briefcase size={22} />}
          title={t("Experience")}
          subtitle={t("Experience Subtitle")}
          mascotSrc="/Coura - Peace.webp"
          mascotAlt="Coura mascot celebrating"
          className="mb-8 sm:mb-10"
        />

        {loading && <SplitDeckSkeleton rows={4} />}

        {error && !loading && (
          <div className="studio-bento-card flex flex-col items-center justify-center gap-3 py-12 text-center p-6 max-w-xl mx-auto">
            <p className="text-sm text-muted-foreground">
              Riwayat pengalaman lengkap dapat dilihat melalui LinkedIn atau halaman Kontak.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <a
                href="https://www.linkedin.com/in/rakha05"
                target="_blank"
                rel="noopener noreferrer"
                className="studio-btn-obsidian px-5 py-2.5 text-xs"
              >
                <span>Lihat LinkedIn</span>
                <ArrowRight size={13} />
              </a>
              <Link to="/contact" className="studio-btn-secondary px-5 py-2.5 text-xs">
                <span>Hubungi Rakha</span>
              </Link>
            </div>
          </div>
        )}

        {!loading && !error && (
          <>
            {/* === SECTION 1: PROFESSIONAL EXPERIENCE === */}
            {careerExperiences.length > 0 && (
              <div className="mb-16 sm:mb-20">
                <div className="grid lg:grid-cols-12 gap-5 lg:gap-6 max-w-6xl mx-auto items-stretch">
                  {/* Left Column: Career List */}
                  <div className="lg:col-span-5 flex flex-col gap-3 text-left max-h-[600px] overflow-y-auto pr-1">
                    <div className="flex items-center justify-between px-1 pb-1 sticky top-0 bg-background/95 backdrop-blur-sm z-20">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                        <Sparkles size={13} style={{ color: "var(--p-accent)" }} />
                        <span>Career Roles ({careerExperiences.length})</span>
                      </span>
                    </div>

                    <div className="flex flex-col gap-3">
                      {careerExperiences.map((exp, idx) => {
                        const isActive = activeCareerIndex === idx;

                        return (
                          <AnimatedSection key={exp.id} delay={idx * 0.04} className="w-full">
                            <div
                              onClick={() =>
                                setActiveCareerIndex((prev) => (prev === idx ? null : idx))
                              }
                              className={`group relative p-4 rounded-[24px] border transition-all duration-250 cursor-pointer flex flex-col ${
                                isActive
                                  ? "bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)] border-transparent shadow-md"
                                  : "studio-bento-card studio-bento-card-hover"
                              }`}
                            >
                              <div className="flex items-center gap-3.5">
                                <div className="flex-shrink-0 w-12 h-12 rounded-[16px] bg-white flex items-center justify-center p-1.5 border border-[#ebecef] overflow-hidden">
                                  {exp.logo ? (
                                    <img
                                      src={exp.logo}
                                      alt={exp.company}
                                      className="object-contain w-full h-full"
                                      loading="lazy"
                                    />
                                  ) : (
                                    <Briefcase className="text-zinc-500 w-5 h-5" />
                                  )}
                                </div>

                                <div className="min-w-0 flex-1 text-left space-y-1">
                                  <div
                                    className={`inline-flex items-center gap-1.5 text-[10.5px] font-mono font-bold ${
                                      isActive ? "opacity-80" : "text-muted-foreground"
                                    }`}
                                  >
                                    <Calendar size={11} className="shrink-0" />
                                    <span>{exp.period}</span>
                                  </div>
                                  <h4 className="font-heading font-extrabold text-sm sm:text-[15px] leading-snug break-words m-0">
                                    {exp.role}
                                  </h4>
                                  <div
                                    className={`text-xs font-medium flex flex-wrap items-center gap-x-2 gap-y-0.5 ${
                                      isActive ? "opacity-85" : "text-muted-foreground"
                                    }`}
                                  >
                                    <span className="font-semibold flex items-center gap-1">
                                      <Building2 size={12} className="shrink-0" />
                                      <span>{exp.company}</span>
                                    </span>
                                    {exp.location && (
                                      <>
                                        <span className="opacity-50">•</span>
                                        <span className="flex items-center gap-1">
                                          <MapPin size={11} className="shrink-0" />
                                          <span>{exp.location}</span>
                                        </span>
                                      </>
                                    )}
                                  </div>
                                </div>

                                <ChevronRight
                                  size={16}
                                  className={`shrink-0 transition-transform duration-200 ${
                                    isActive
                                      ? "rotate-90 lg:rotate-0 opacity-100"
                                      : "opacity-40 group-hover:opacity-100"
                                  }`}
                                />
                              </div>
                            </div>

                            {/* Mobile Accordion Detail */}
                            <AnimatePresence>
                              {isActive &&
                                activeCareerIndex !== null &&
                                careerExperiences[activeCareerIndex] && (
                                  <motion.div
                                    key={`career-detail-${idx}`}
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    exit={{ opacity: 0, height: 0 }}
                                    transition={{ duration: 0.25 }}
                                    className="lg:hidden overflow-hidden mt-2.5"
                                  >
                                    <div className="studio-bento-card p-4">
                                      <RoleDetailCard
                                        exp={careerExperiences[activeCareerIndex]}
                                      />
                                    </div>
                                  </motion.div>
                                )}
                            </AnimatePresence>
                          </AnimatedSection>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right Column: Sticky Role Inspector Bento Card */}
                  <div className="hidden lg:block lg:col-span-7 h-full">
                    <div className="sticky top-24 h-full min-h-[520px] studio-bento-card p-6 sm:p-7 flex flex-col justify-between">
                      <AnimatePresence mode="wait">
                        {activeCareerIndex !== null &&
                        careerExperiences[activeCareerIndex] ? (
                          <motion.div
                            key={`work-console-${activeCareerIndex}`}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.22 }}
                            className="flex-grow flex flex-col justify-between h-full"
                          >
                            <RoleDetailCard
                              exp={careerExperiences[activeCareerIndex]}
                            />
                          </motion.div>
                        ) : (
                          <div className="h-full min-h-[460px] flex flex-col items-center justify-center text-center p-8 text-muted-foreground">
                            <Briefcase size={34} className="mb-3 opacity-40" />
                            <span className="font-heading font-extrabold text-sm text-foreground mb-1">
                              Select a Career Role
                            </span>
                            <span className="text-xs text-muted-foreground max-w-xs">
                              Click any role on the left to inspect responsibilities, deliverables, and tools.
                            </span>
                          </div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* === SECTION 2: COMPETITIVE EXPERIENCE === */}
            {flattenedCompetitions.length > 0 && (
              <div>
                <AnimatedSection>
                  <div className="flex items-center justify-between mb-6 gap-3 flex-wrap">
                    <div className="flex items-center gap-3">
                      <span className="w-10 h-10 rounded-[15px] bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)] flex items-center justify-center">
                        <Trophy size={19} />
                      </span>
                      <h3 className="font-heading text-xl sm:text-2xl font-extrabold text-foreground m-0">
                        {t("Competitive Experience") || "Competitive Experience"}
                      </h3>
                    </div>
                    <span className="text-xs font-mono font-bold px-3.5 py-1.5 rounded-full studio-badge-accent">
                      {flattenedCompetitions.length} Milestones
                    </span>
                  </div>
                </AnimatedSection>

                <div className="grid lg:grid-cols-12 gap-5 lg:gap-6 max-w-6xl mx-auto items-stretch">
                  {/* Left Column */}
                  <div className="lg:col-span-5 flex flex-col gap-3 text-left max-h-[600px] overflow-y-auto pr-1">
                    {flattenedCompetitions.map((comp, idx) => {
                      const isActive = activeCompIndex === idx;

                      return (
                        <AnimatedSection key={comp.id} delay={idx * 0.04} className="w-full">
                          <div
                            onClick={() =>
                              setActiveCompIndex((prev) => (prev === idx ? null : idx))
                            }
                            className={`group relative p-4 rounded-[24px] border transition-all duration-250 cursor-pointer flex flex-col w-full min-w-0 ${
                              isActive
                                ? "bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)] border-transparent shadow-md"
                                : "studio-bento-card studio-bento-card-hover"
                            }`}
                          >
                            <div className="flex items-center gap-3.5">
                              <div className="flex-shrink-0 w-12 h-12 rounded-[16px] bg-white flex items-center justify-center border border-[#ebecef] overflow-hidden">
                                {comp.logo ? (
                                  <img
                                    src={comp.logo}
                                    alt={comp.title}
                                    className="object-cover w-full h-full"
                                    loading="lazy"
                                  />
                                ) : (
                                  <Trophy className="text-amber-500 w-5 h-5" />
                                )}
                              </div>

                              <div className="min-w-0 flex-1 text-left">
                                <span
                                  className={`font-mono text-[10px] font-bold block mb-0.5 ${
                                    isActive ? "opacity-80" : "text-muted-foreground"
                                  }`}
                                >
                                  {comp.period}
                                </span>
                                <h4 className="font-heading font-extrabold text-sm leading-snug break-words m-0">
                                  {comp.role}
                                </h4>
                                <p
                                  className={`text-xs mt-0.5 font-medium leading-relaxed break-words m-0 ${
                                    isActive ? "opacity-85" : "text-muted-foreground"
                                  }`}
                                >
                                  {comp.title}
                                </p>
                              </div>

                              <ChevronRight
                                size={16}
                                className={`shrink-0 transition-transform duration-200 ${
                                  isActive
                                    ? "rotate-90 lg:rotate-0 opacity-100"
                                    : "opacity-40 group-hover:opacity-100"
                                }`}
                              />
                            </div>

                            <div className="flex flex-wrap gap-1.5 mt-3">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold tracking-wide inline-flex items-center gap-1 ${
                                  isActive
                                    ? "bg-white/15 text-current"
                                    : "studio-badge-accent"
                                }`}
                              >
                                🏆 {comp.award}
                              </span>
                            </div>
                          </div>

                          {/* Mobile Accordion */}
                          <AnimatePresence>
                            {isActive &&
                              activeCompIndex !== null &&
                              flattenedCompetitions[activeCompIndex] && (
                                <motion.div
                                  key={`comp-detail-${idx}`}
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: "auto" }}
                                  exit={{ opacity: 0, height: 0 }}
                                  transition={{ duration: 0.25 }}
                                  className="lg:hidden overflow-hidden mt-2.5 w-full"
                                >
                                  <div className="studio-bento-card p-4">
                                    <CompetitionDetailCard
                                      comp={flattenedCompetitions[activeCompIndex]}
                                    />
                                  </div>
                                </motion.div>
                              )}
                          </AnimatePresence>
                        </AnimatedSection>
                      );
                    })}
                  </div>

                  {/* Right Column */}
                  <div className="hidden lg:block lg:col-span-7 h-full">
                    <div className="sticky top-24 h-full min-h-[520px] studio-bento-card p-6 sm:p-7 flex flex-col justify-between">
                      <AnimatePresence mode="wait">
                        {activeCompIndex !== null &&
                        flattenedCompetitions[activeCompIndex] ? (
                          <motion.div
                            key={`comp-console-${activeCompIndex}`}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.22 }}
                            className="flex-grow flex flex-col justify-between h-full"
                          >
                            <CompetitionDetailCard
                              comp={flattenedCompetitions[activeCompIndex]}
                            />
                          </motion.div>
                        ) : (
                          <div className="h-full min-h-[460px] flex flex-col items-center justify-center text-center p-8 text-muted-foreground">
                            <Trophy size={34} className="mb-3 opacity-40" />
                            <span className="font-heading font-extrabold text-sm text-foreground mb-1">
                              Select a Competition Milestone
                            </span>
                            <span className="text-xs text-muted-foreground max-w-xs">
                              Click any milestone on the left to inspect what was built and key outcomes.
                            </span>
                          </div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};

const RoleDetailCard = ({ exp }: { exp: Experience }) => {
  return (
    <div className="flex flex-col space-y-5 text-left w-full min-w-0">
      <div className="flex items-start justify-between gap-3 pb-4 border-b border-border flex-wrap">
        <div className="space-y-1 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold studio-badge-accent">
            <Calendar size={12} />
            <span>{exp.period}</span>
          </span>
          <h3 className="font-heading text-lg sm:text-xl font-extrabold text-foreground leading-snug pt-1 m-0">
            {exp.role}
          </h3>
          <p className="text-xs sm:text-sm font-semibold text-muted-foreground m-0">
            {exp.company} {exp.location ? `• ${exp.location}` : ""}
          </p>
        </div>
      </div>

      <div className="space-y-2.5">
        <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground m-0">
          Key Responsibilities &amp; Impact
        </h4>
        <div className="space-y-2">
          {exp.description?.map((desc, i) => (
            <div key={i} className="studio-subcard p-3.5 flex gap-2.5 items-start text-xs sm:text-[13px] text-foreground leading-relaxed">
              <CheckCircle2
                size={15}
                className="shrink-0 mt-0.5 text-emerald-500"
              />
              <span>{desc}</span>
            </div>
          ))}
        </div>
      </div>

      {exp.tools && exp.tools.length > 0 && (
        <div className="pt-4 border-t border-border">
          <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground mb-2.5">
            Tools &amp; Stack
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {exp.tools.map((tool) => (
              <span
                key={tool}
                className="px-3 py-1 text-xs font-bold font-mono bg-secondary text-foreground border border-border rounded-full"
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

const CompetitionDetailCard = ({ comp }: { comp: FlattenedCompetition }) => {
  return (
    <div className="flex flex-col space-y-5 text-left w-full min-w-0">
      <div className="flex items-start justify-between gap-3 pb-4 border-b border-border flex-wrap">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-extrabold studio-badge-accent">
              🏆 {comp.award}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono font-bold bg-secondary border border-border text-muted-foreground">
              {comp.period}
            </span>
          </div>
          <h3 className="font-heading text-lg sm:text-xl font-extrabold text-foreground leading-snug pt-1 m-0">
            {comp.role}
          </h3>
          <p className="text-xs sm:text-sm font-semibold text-muted-foreground m-0">
            {comp.title}
          </p>
        </div>
      </div>

      {comp.what_was_built && (
        <div className="space-y-2 min-w-0">
          <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 m-0">
            <Sparkles size={12} style={{ color: "var(--p-accent)" }} />
            <span>What Was Built</span>
          </h4>
          <div className="studio-subcard p-4 text-xs sm:text-[13px] leading-relaxed text-foreground break-words">
            {comp.what_was_built}
          </div>
        </div>
      )}

      {comp.impact_achievements && comp.impact_achievements.length > 0 && (
        <div className="space-y-2 min-w-0">
          <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 m-0">
            <Award size={12} style={{ color: "var(--p-accent)" }} />
            <span>Impact &amp; Achievements</span>
          </h4>
          <div className="space-y-2">
            {comp.impact_achievements.map((item, i) => (
              <div
                key={i}
                className="studio-subcard p-3.5 flex gap-2.5 items-start text-xs sm:text-[13px] text-foreground leading-relaxed"
              >
                <CheckCircle2
                  size={15}
                  className="shrink-0 mt-0.5 text-emerald-500"
                />
                <span className="break-words min-w-0 flex-1">{item}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {comp.skills && comp.skills.length > 0 && (
        <div className="pt-4 border-t border-border min-w-0">
          <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground mb-2.5">
            Skills Applied
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {comp.skills.map((skill) => (
              <span
                key={skill}
                className="px-3 py-1 text-xs font-bold font-mono bg-secondary text-foreground border border-border rounded-full"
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
