import { useState, useEffect, useCallback } from "react";
import {
  ExternalLink,
  Github,
  FolderKanban,
  Star,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import useEmblaCarousel from "embla-carousel-react";
import AnimatedSection from "@/components/common/AnimatedSection";
import SectionHeader from "@/components/common/SectionHeader";
import { FeaturedSpotlightSkeleton } from "@/components/skeletons/PageSkeletons";
import { getProjects } from "@/lib/supabase";
import { adaptProject, type Project } from "@/components/sections/Projects";
import { ProjectDetailModal } from "@/components/sections/ProjectDetailModal";

interface FeaturedProjectsProps {
  hideHeader?: boolean;
  className?: string;
}

export const FeaturedProjects = ({ hideHeader = false, className = "" }: FeaturedProjectsProps) => {
  const { t } = useTranslation();
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: "center",
    skipSnaps: false,
  });

  useEffect(() => {
    getProjects()
      .then((projectsData) => {
        const mapped = projectsData.map(adaptProject);
        const featured = mapped.filter((p) => p.featured);
        setProjects(featured);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setActiveIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi, onSelect]);

      const scrollTo = useCallback(
    (index: number) => emblaApi && emblaApi.scrollTo(index),
    [emblaApi]
  );

  return (
    <section
      id="featured-projects"
      className={
        hideHeader
          ? `relative z-10 text-left ${className}`
          : `py-5 sm:py-12 relative z-10 overflow-hidden text-left ${className}`
      }
    >
      <div className={hideHeader ? "w-full" : "container mx-auto px-3.5 sm:px-6 max-w-6xl"}>
        {!hideHeader && (
          <SectionHeader
            icon={<Sparkles size={18} />}
            title={t("Featured Projects")}
            subtitle={t("Featured Projects Subtitle")}
            mascotSrc="/Coura - Peak.webp"
            mascotAlt="Coura mascot peeking"
            className="mb-4 sm:mb-6"
          />
        )}

        {loading && <FeaturedSpotlightSkeleton />}

        {error && !loading && (
          <div className="studio-bento-card flex flex-col items-center justify-center gap-3 py-12 text-center p-6">
            <p className="text-sm text-muted-foreground">
              Koleksi proyek tersedia melalui halaman Projects atau Hub Tautan Resmi.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <Link to="/projects" className="studio-btn-obsidian px-5 py-2.5 text-xs">
                <span>Buka Halaman Projects</span>
                <ArrowRight size={13} />
              </Link>
              <Link to="/bio" className="studio-btn-secondary px-5 py-2.5 text-xs">
                <span>Official Link Hub</span>
                <ExternalLink size={13} />
              </Link>
            </div>
          </div>
        )}

        {!loading && !error && projects.length > 0 && (
          <AnimatedSection delay={0.08}>
            <div className="space-y-4 sm:space-y-6">
              <div className="relative group/carousel">
                <div ref={emblaRef} className="overflow-hidden">
                  <div className="flex gap-3 sm:gap-4 md:gap-5 items-stretch">
                    {projects.map((project, i) => {
                      const isActive = activeIndex === i;
                      const isLoaded =
                        activeIndex === i ||
                        Math.abs(activeIndex - i) <= 1 ||
                        (activeIndex === 0 && i === projects.length - 1) ||
                        (activeIndex === projects.length - 1 && i === 0);

                      return (
                        <div
                          key={project.id}
                          className="flex-[0_0_93%] sm:flex-[0_0_88%] md:flex-[0_0_100%] min-w-0 flex"
                        >
                          <div
                            onClick={() => {
                              if (!isActive) {
                                emblaApi?.scrollTo(i);
                              } else {
                                setSelectedProject(project);
                              }
                            }}
                            className="w-full studio-bento-card studio-bento-card-hover p-3 sm:p-5 cursor-pointer grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-5 items-stretch h-full"
                          >
                            {/* Media Frame */}
                            <div className="md:col-span-7 relative h-[168px] sm:h-[250px] md:h-full md:min-h-[290px] rounded-[14px] sm:rounded-[18px] overflow-hidden bg-secondary border border-border">
                              {project.image && isLoaded ? (
                                <img
                                  src={project.image}
                                  alt={project.title}
                                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                                  loading="lazy"
                                />
                              ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground/40">
                                  <FolderKanban size={42} className="mb-2" />
                                  <span className="text-xs">{t("No preview image")}</span>
                                </div>
                              )}

                              {/* Slide Counter */}
                              <div className="absolute top-2 left-2 sm:top-2.5 sm:left-2.5 z-20">
                                <span className="inline-flex items-center gap-1 rounded-full px-2 sm:px-2.5 py-0.5 text-[9.5px] sm:text-[10px] font-bold font-mono bg-card/92 text-foreground backdrop-blur-md border border-border shadow-xs">
                                  {String(i + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
                                </span>
                              </div>

                              {/* Featured Studio Accent Pill */}
                              <div className="absolute top-2 right-2 sm:top-2.5 sm:right-2.5 z-20">
                                <span
                                  className="inline-flex items-center gap-1 rounded-full px-2 sm:px-2.5 py-0.5 text-[9.5px] sm:text-[10px] font-bold shadow-sm"
                                  style={{
                                    background: "var(--p-accent-gradient)",
                                    color: "var(--p-accent-on)",
                                  }}
                                >
                                  <Star size={9} fill="currentColor" strokeWidth={0} />
                                  <span>Featured</span>
                                </span>
                              </div>
                            </div>

                            {/* Editorial Case Study Details */}
                            <div className="md:col-span-5 flex flex-col justify-between gap-2.5 sm:gap-3.5 h-full py-0.5 px-0.5">
                              <div className="space-y-2 sm:space-y-2.5">
                                <div className="flex flex-wrap gap-1">
                                  {project.category.map((cat) => (
                                    <span
                                      key={cat}
                                      className="px-2 sm:px-2.5 py-0.5 text-[10px] sm:text-[10.5px] font-semibold rounded-full studio-badge-accent"
                                    >
                                      {t(cat)}
                                    </span>
                                  ))}
                                </div>

                                <h3 className="font-heading text-[15px] sm:text-lg lg:text-xl font-extrabold text-foreground leading-snug line-clamp-1 sm:line-clamp-none m-0">
                                  {project.title}
                                </h3>

                                <p className="text-muted-foreground text-[11.5px] sm:text-[13px] leading-relaxed line-clamp-2 sm:line-clamp-3 m-0">
                                  {project.description}
                                </p>

                                <div className="flex flex-wrap gap-1 sm:gap-1.5 pt-0.5">
                                  {project.tech.slice(0, 5).map((tech) => (
                                    <span
                                      key={tech}
                                      className="px-2 sm:px-2.5 py-0.5 text-[10px] sm:text-[11px] font-semibold text-foreground bg-secondary rounded-full border border-border"
                                    >
                                      {tech}
                                    </span>
                                  ))}
                                  {project.tech.length > 5 && (
                                    <span className="px-2 sm:px-2.5 py-0.5 text-[10px] sm:text-[11px] font-semibold text-muted-foreground bg-secondary rounded-full border border-border">
                                      +{project.tech.length - 5}
                                    </span>
                                  )}
                                </div>
                              </div>

                              <div className="pt-2.5 sm:pt-3 border-t border-border flex flex-wrap items-center gap-1.5 sm:gap-2">
                                {project.liveUrl && (
                                  <a
                                    href={project.liveUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="studio-btn-obsidian px-3 sm:px-3.5 py-1.5 sm:py-2 text-[11px] sm:text-xs"
                                  >
                                    <span>{project.liveUrlLabel || t("Live Demo")}</span>
                                    <ExternalLink size={11} />
                                  </a>
                                )}
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedProject(project);
                                  }}
                                  className="studio-btn-secondary px-3 sm:px-3.5 py-1.5 sm:py-2 text-[11px] sm:text-xs cursor-pointer"
                                >
                                  <span>{t("Details")}</span>
                                  <ArrowRight size={11} />
                                </button>
                                {project.githubUrl && (
                                  <a
                                    href={project.githubUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-secondary hover:bg-[var(--p-obsidian)] text-foreground hover:text-[var(--p-obsidian-on)] border border-border flex items-center justify-center transition-colors ml-auto"
                                    title={t("Source Code")}
                                  >
                                    <Github size={13} />
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Desktop / Tablet Prev / Next Studio Buttons (Hidden on < sm so they never cover card text) */}
                <button
                  type="button"
                  onClick={() => emblaApi?.scrollPrev()}
                  className="hidden sm:flex absolute sm:-left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-card border border-border shadow-md text-foreground items-center justify-center hover:bg-[var(--p-obsidian)] hover:text-[var(--p-obsidian-on)] transition-all cursor-pointer"
                  aria-label="Previous slide"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => emblaApi?.scrollNext()}
                  className="hidden sm:flex absolute sm:-right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-card border border-border shadow-md text-foreground items-center justify-center hover:bg-[var(--p-obsidian)] hover:text-[var(--p-obsidian-on)] transition-all cursor-pointer"
                  aria-label="Next slide"
                >
                  <ChevronRight size={16} />
                </button>
              </div>

              {/* Single-Row Mobile Controls + Dots + View All CTA */}
              <div className="flex flex-row items-center justify-between gap-2 pt-0.5">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => emblaApi?.scrollPrev()}
                    className="sm:hidden w-7 h-7 rounded-full bg-card border border-border flex items-center justify-center text-foreground cursor-pointer shrink-0"
                    aria-label="Previous slide"
                  >
                    <ChevronLeft size={13} />
                  </button>
                  <div className="flex items-center gap-1.5">
                    {projects.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => scrollTo(i)}
                        className={`carousel-dot ${activeIndex === i ? "active" : ""}`}
                        aria-label={`Go to slide ${i + 1}`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => emblaApi?.scrollNext()}
                    className="sm:hidden w-7 h-7 rounded-full bg-card border border-border flex items-center justify-center text-foreground cursor-pointer shrink-0"
                    aria-label="Next slide"
                  >
                    <ChevronRight size={13} />
                  </button>
                </div>

                {!hideHeader && (
                  <Link
                    to="/projects"
                    className="studio-btn-obsidian px-3.5 sm:px-6 py-2 sm:py-2.5 text-[11px] sm:text-xs shrink-0"
                  >
                    <span>{t("View All Projects") || "View All Projects"}</span>
                    <ArrowRight size={13} />
                  </Link>
                )}
              </div>
            </div>
          </AnimatedSection>
        )}
      </div>

      {/* Shared Executive Studio Case-Study Modal (Desktop 2-Column + Mobile Bottom-Sheet) */}
      <ProjectDetailModal
        project={selectedProject}
        projects={projects}
        onSelectProject={setSelectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
};

export default FeaturedProjects;
