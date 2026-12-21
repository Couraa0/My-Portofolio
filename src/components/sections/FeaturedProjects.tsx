import { useState, useEffect, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ExternalLink,
  Github,
  FolderKanban,
  Star,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Terminal,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import useEmblaCarousel from "embla-carousel-react";
import AnimatedSection from "@/components/common/AnimatedSection";
import { getProjects, type Project as DBProject } from "@/lib/supabase";
import { adaptProject, type Project, colorMap } from "@/components/sections/Projects";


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
  const [isHovered, setIsHovered] = useState(false);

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

  // Track active slide
  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setActiveIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    return () => { emblaApi.off("select", onSelect); };
  }, [emblaApi, onSelect]);


  // Modal body scroll lock
  useEffect(() => {
    if (selectedProject) {
      document.body.style.overflow = "hidden";
      window.dispatchEvent(new CustomEvent("modalState", { detail: false }));
    } else {
      document.body.style.overflow = "unset";
      window.dispatchEvent(new CustomEvent("modalState", { detail: false }));
    }
    return () => {
      document.body.style.overflow = "unset";
      window.dispatchEvent(new CustomEvent("modalState", { detail: false }));
    };
  }, [selectedProject]);

  const scrollTo = useCallback(
    (index: number) => emblaApi && emblaApi.scrollTo(index),
    [emblaApi]
  );

  return (
    <section
      id="featured-projects"
      className={hideHeader ? `relative z-10 text-left ${className}` : `py-24 bg-background relative z-10 overflow-hidden text-left border-t border-border/30 ${className}`}
    >
      {/* Glow Orbs */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-[600px] aspect-square bg-blue-500/5 blur-[120px] pointer-events-none rounded-full" />

      <div className={hideHeader ? "w-full" : "container mx-auto px-4 sm:px-6 max-w-6xl"}>
        {/* Section Header */}
        {!hideHeader && (
          <AnimatedSection>
            <div className="text-center mb-12 relative">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold mb-4 border"
                style={{
                  background: "hsl(215 100% 55% / 0.08)",
                  borderColor: "hsl(215 100% 55% / 0.25)",
                  color: "hsl(215 100% 50%)",
                }}
              >
                <Sparkles size={13} className="text-sky-500" />
                {t("FEATURED") || "FEATURED"}
              </span>
              <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
                {t("Featured Projects")}
              </h2>
              <p className="text-muted-foreground mt-3 text-sm max-w-md mx-auto">
                {t("Featured Projects Subtitle")}
              </p>

              {/* Coura Peak mascot */}
              <motion.img
                src="/Coura - Peak.webp"
                alt="Coura mascot peeking"
                className="absolute -right-2 sm:right-4 lg:right-16 -top-4 w-16 sm:w-20 h-auto drop-shadow-md select-none hidden md:block pointer-events-none"
                animate={{ y: [0, -3, 0], x: [0, 4, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                draggable={false}
              />
            </div>
          </AnimatedSection>
        )}

        {/* Loading */}
        {loading && (
          <div className="space-y-6">
            <div className="rounded-2xl bg-card border border-border/60 overflow-hidden animate-pulse h-[420px]" />
            <div className="flex justify-center gap-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="w-8 h-2 bg-muted rounded-full" />
              ))}
            </div>
          </div>
        )}

        {/* Fallback Link Notice */}
        {error && !loading && (
          <div className="flex flex-col items-center justify-center gap-3 py-14 text-center rounded-2xl border border-border/60 bg-card/70 p-6">
            <p className="text-sm text-muted-foreground">
              Koleksi proyek tersedia melalui halaman Projects atau Hub Tautan Resmi.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/projects"
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
              >
                <span>Buka Halaman Projects</span>
                <ArrowRight size={13} />
              </Link>
              <Link
                to="/bio"
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold border border-border bg-background hover:bg-muted transition-colors"
              >
                <span>Official Link Hub</span>
                <ExternalLink size={13} />
              </Link>
            </div>
          </div>
        )}

        {/* ═══ CAROUSEL ═══ */}
        {!loading && !error && projects.length > 0 && (
          <AnimatedSection delay={0.1}>
            <div className="space-y-8">
              {/* Carousel Viewport */}
              <div
                className="relative group/carousel"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
              >
                {/* Embla container */}
                <div ref={emblaRef} className="overflow-hidden">
                  <div className="flex gap-5 md:gap-0">
                    {projects.map((project, i) => {
                      const theme =
                        colorMap[project.color || "default"] ||
                        colorMap["default"];
                      const isActive = activeIndex === i;
                      // Lazy-render carousel images to save massive bandwidth
                      const isLoaded = 
                        activeIndex === i || 
                        Math.abs(activeIndex - i) <= 1 || 
                        (activeIndex === 0 && i === projects.length - 1) || 
                        (activeIndex === projects.length - 1 && i === 0);

                      return (
                        <div
                          key={project.id}
                          className="flex-[0_0_85%] sm:flex-[0_0_45%] md:flex-[0_0_100%] min-w-0 cursor-pointer"
                        >
                          {/* Slide Card */}
                          <motion.div
                            animate={{
                              scale: isActive ? 1 : 0.97,
                              opacity: isActive ? 1 : 0.75,
                            }}
                            transition={{ duration: 0.35, ease: "easeOut" }}
                            className="relative rounded-2xl overflow-hidden bg-card border border-border/60 cursor-pointer perspective-container entry-shimmer flex flex-col md:block h-full"
                            onClick={(e) => {
                              if (!isActive) {
                                e.stopPropagation();
                                emblaApi?.scrollTo(i);
                              } else {
                                setSelectedProject(project);
                              }
                            }}
                          >
                            {/* Image Side */}
                            <div className="relative h-[200px] sm:h-[260px] md:h-[420px] overflow-hidden shrink-0">
                              {project.image && isLoaded ? (
                                <motion.img
                                  src={project.image}
                                  alt={project.title}
                                  className="w-full h-full object-cover"
                                  loading="lazy"
                                  initial={false}
                                  whileHover={{ scale: 1.03 }}
                                  transition={{ duration: 0.6 }}
                                />
                              ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground/30 bg-muted">
                                  <FolderKanban size={64} className="mb-4" />
                                  <span>{t("No preview image")}</span>
                                </div>
                              )}

                              {/* Gradient overlay on image bottom (Desktop only) */}
                              <div className="hidden md:block absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent pointer-events-none" />

                              {/* Slide Counter */}
                              <div className="absolute top-3 left-3 sm:top-5 sm:left-5 z-20">
                                <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 sm:px-3 sm:py-1 text-[9px] sm:text-[10px] font-bold font-mono text-white/90 bg-black/40 md:bg-white/10 backdrop-blur-md border border-white/20">
                                  <Star
                                    size={10}
                                    fill="currentColor"
                                    strokeWidth={0}
                                    className="text-yellow-400"
                                  />
                                  {String(i + 1).padStart(2, "0")} /{" "}
                                  {String(projects.length).padStart(2, "0")}
                                </span>
                              </div>

                              {/* Featured badge */}
                              <div className="absolute top-3 right-3 sm:top-5 sm:right-5 z-20">
                                <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 sm:px-3 sm:py-1 text-[8px] sm:text-[9px] font-extrabold uppercase tracking-wider text-white bg-blue-600/90 backdrop-blur-sm shadow-lg">
                                  <Star
                                    size={10}
                                    fill="currentColor"
                                    strokeWidth={0}
                                  />
                                  FEATURED
                                </span>
                              </div>
                            </div>

                            {/* Content Block — Below image on mobile, absolute overlay on desktop */}
                            <div className="relative md:absolute md:bottom-0 md:left-0 md:right-0 p-4 sm:p-6 md:p-7 z-10 bg-card md:bg-transparent border-t md:border-0 border-border/40">
                              <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 sm:gap-4">
                                {/* Info */}
                                <div className="flex-1 min-w-0">
                                  {/* Category tags */}
                                  <div className="flex flex-wrap gap-1.5 mb-2 sm:mb-3">
                                    {project.category.map((cat) => (
                                      <span
                                        key={cat}
                                        className="px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 md:text-white/90 bg-blue-500/10 md:bg-white/10 backdrop-blur-sm rounded-full border border-blue-500/20 md:border-white/10"
                                      >
                                        {t(cat)}
                                      </span>
                                    ))}
                                  </div>

                                  <h3 className="font-heading text-lg sm:text-2xl md:text-3xl font-extrabold text-foreground md:text-white mb-1.5 leading-tight">
                                    {project.title}
                                  </h3>
                                  <p className="text-muted-foreground md:text-white/70 text-xs sm:text-sm leading-relaxed line-clamp-2 max-w-2xl">
                                    {project.description}
                                  </p>

                                  {/* Tech Stack */}
                                  <div className="flex flex-wrap gap-1.5 mt-2.5 sm:mt-3">
                                    {project.tech.slice(0, 5).map((tech) => (
                                      <span
                                        key={tech}
                                        className="px-2 py-0.5 text-[9.5px] sm:text-[10px] font-bold font-mono text-blue-600 dark:text-blue-300 bg-blue-500/10 md:bg-blue-500/15 backdrop-blur-sm rounded-md border border-blue-500/20 md:border-blue-400/15"
                                      >
                                        {tech}
                                      </span>
                                    ))}
                                    {project.tech.length > 5 && (
                                      <span className="px-2 py-0.5 text-[9.5px] sm:text-[10px] font-bold font-mono text-muted-foreground md:text-white/60 bg-muted md:bg-white/5 rounded-md border border-border/40 md:border-white/10">
                                        +{project.tech.length - 5}
                                      </span>
                                    )}
                                  </div>
                                </div>

                                {/* Quick Actions */}
                                <div className="flex items-center gap-2 flex-shrink-0 pt-1 md:pt-0">
                                  {project.liveUrl && (
                                    <a
                                      href={project.liveUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      onClick={(e) => e.stopPropagation()}
                                      className="flex items-center gap-1.5 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full text-[9.5px] sm:text-[10px] font-bold font-mono text-white bg-blue-600 backdrop-blur-sm border border-blue-500/30 hover:bg-blue-700 transition-all duration-300 shadow-md"
                                    >
                                      {project.liveUrlLabel || t("Live Demo")}
                                      <ExternalLink size={11} />
                                    </a>
                                  )}
                                  {project.githubUrl && (
                                    <a
                                      href={project.githubUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      onClick={(e) => e.stopPropagation()}
                                      className="flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full text-foreground md:text-white/80 bg-muted md:bg-white/10 backdrop-blur-sm border border-border/60 md:border-white/10 hover:bg-muted/80 transition-all duration-300"
                                      title={t("Source Code")}
                                    >
                                      <Github size={14} />
                                    </a>
                                  )}
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedProject(project);
                                    }}
                                    className="flex items-center gap-1.5 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full text-[9.5px] sm:text-[10px] font-bold font-mono text-foreground md:text-white/90 bg-muted md:bg-white/10 backdrop-blur-sm border border-border/60 md:border-white/15 hover:bg-muted/80 transition-all duration-300"
                                  >
                                    {t("Details")}
                                    <ArrowRight size={11} />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Prev / Next Buttons */}
                <button
                  onClick={() => emblaApi?.scrollPrev()}
                  className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-white flex items-center justify-center hover:bg-black/60 transition-all duration-300 opacity-80 sm:opacity-0 sm:group-hover/carousel:opacity-100 hover:scale-110"
                  aria-label="Previous slide"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  onClick={() => emblaApi?.scrollNext()}
                  className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-white flex items-center justify-center hover:bg-black/60 transition-all duration-300 opacity-80 sm:opacity-0 sm:group-hover/carousel:opacity-100 hover:scale-110"
                  aria-label="Next slide"
                >
                  <ChevronRight size={18} />
                </button>
              </div>

              {/* Dot Indicators */}
              <div className="flex items-center justify-center gap-2">
                {projects.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => scrollTo(i)}
                    className={`carousel-dot ${activeIndex === i ? "active" : ""}`}
                    aria-label={`Go to slide ${i + 1}`}
                  />
                ))}
              </div>

              {/* View All Projects CTA */}
              <div className="flex justify-center">
                <Link
                  to="/projects"
                  className="group relative flex items-center justify-center gap-2 py-3 px-8 rounded-full overflow-hidden transition-all duration-350 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-500/10 bg-card border border-border hover:border-blue-500/50"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-blue-500/0 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <span className="tracking-widest uppercase text-[10px] font-bold font-mono text-muted-foreground group-hover:text-blue-500 transition-colors duration-300">
                    {t("View All Projects") || "View All Projects"}
                  </span>
                  <ArrowRight
                    size={13}
                    className="text-muted-foreground group-hover:text-blue-500 group-hover:translate-x-1 transition-all duration-300"
                  />
                </Link>
              </div>
            </div>
          </AnimatedSection>
        )}
      </div>

      {/* Project Detail Modal (preserved from original) */}
      {createPortal(
        <AnimatePresence>
          {selectedProject && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="fixed inset-0 z-[120] bg-background overflow-y-auto"
              onScroll={(e) => {
                window.dispatchEvent(
                  new CustomEvent("modalState", {
                    detail: e.currentTarget.scrollTop > 20,
                  })
                );
              }}
            >
              <div className="container mx-auto px-4 sm:px-6 pt-28 pb-12 max-w-4xl min-h-screen flex flex-col">
                <div className="relative p-6 border border-border/80 rounded-2xl bg-card/30 shadow-inner overflow-hidden mb-12">
                  <div className="absolute top-2 left-2 w-3 h-3 border-t border-l border-blue-500/50" />
                  <div className="absolute top-2 right-2 w-3 h-3 border-t border-r border-blue-500/50" />
                  <div className="absolute bottom-2 left-2 w-3 h-3 border-b border-l border-blue-500/50" />
                  <div className="absolute bottom-2 right-2 w-3 h-3 border-b border-r border-blue-500/50" />

                  {/* Title Header */}
                  <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-left">
                    <div>
                      <span className="font-mono text-[9px] text-blue-500 font-bold uppercase tracking-wider block">
                        DIAGNOSTIC_REPORT
                      </span>
                      <h1 className="text-2xl md:text-4xl font-heading font-bold text-foreground mt-0.5">
                        {selectedProject.title}
                      </h1>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] text-slate-400">
                      <span className="p-1 px-2 bg-muted rounded border border-border/40">
                        ROLE: {selectedProject.role || "Developer"}
                      </span>
                      <span className="p-1 px-2 bg-muted rounded border border-border/40">
                        CAT:{" "}
                        {selectedProject.category
                          .map((cat) => t(cat))
                          .join(", ")}
                      </span>
                    </div>
                  </div>

                  {/* Image Scanner */}
                  <div className="w-full relative rounded-xl overflow-hidden bg-muted/40 aspect-video mb-8 border border-border/60">
                    {selectedProject.image ? (
                      <img
                        src={selectedProject.image}
                        alt={selectedProject.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground/45">
                        <FolderKanban size={64} className="mb-4" />
                        <span>{t("No preview image")}</span>
                      </div>
                    )}
                  </div>

                  {/* Content Matrix Grid */}
                  <div className="grid md:grid-cols-12 gap-8 text-left">
                    <div className="md:col-span-8 space-y-6">
                      <section className="space-y-2">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                          <Terminal size={14} className="text-blue-500" />
                          SYSTEM_OVERVIEW
                        </h3>
                        <p className="text-muted-foreground leading-relaxed text-sm whitespace-pre-wrap font-sans">
                          {selectedProject.description}
                        </p>
                      </section>

                      {selectedProject.additionalDesc && (
                        <section className="space-y-2">
                          <h3 className="text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                            <Cpu size={14} className="text-sky-500" />
                            APPROACH_AND_SOLUTION
                          </h3>
                          <p className="text-muted-foreground leading-relaxed text-sm whitespace-pre-wrap font-sans">
                            {selectedProject.additionalDesc}
                          </p>
                        </section>
                      )}

                      {selectedProject.projectOutput &&
                        selectedProject.projectOutput.length > 0 && (
                          <section className="space-y-2">
                            <h3 className="text-sm font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                              <Sparkles
                                size={14}
                                className="text-purple-500"
                              />
                              {t("Key Features")}
                            </h3>
                            <ul className="grid gap-2.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                              {selectedProject.projectOutput.map(
                                (output, idx) => (
                                  <li key={idx} className="flex items-start">
                                    <span className="text-blue-500 font-bold mr-2.5">
                                      &gt;
                                    </span>
                                    <span className="leading-relaxed">
                                      {output}
                                    </span>
                                  </li>
                                )
                              )}
                            </ul>
                          </section>
                        )}
                    </div>

                    <div className="md:col-span-4 space-y-6">
                      <section className="space-y-3">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
                          COMPILED_TECH
                        </h3>
                        <ul className="flex flex-wrap gap-1.5">
                          {selectedProject.tech.map((tech) => (
                            <li
                              key={tech}
                              className="px-2.5 py-1 text-[10px] font-bold font-mono bg-blue-500/5 text-blue-600 dark:text-blue-400 border border-blue-500/10 rounded-md"
                            >
                              {tech}
                            </li>
                          ))}
                        </ul>
                      </section>

                      <section className="space-y-3">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
                          TRANSCEIVER_LINKS
                        </h3>
                        <div className="flex flex-col gap-2.5">
                          {selectedProject.liveUrl && (
                            <a
                              href={selectedProject.liveUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center justify-between p-3 rounded-xl bg-blue-500/10 text-blue-600 border border-blue-500/10 font-bold font-mono text-xs hover:bg-blue-500 hover:text-white hover:border-blue-500 transition-all shadow-sm"
                            >
                              {selectedProject.liveUrlLabel || t("Live Demo")}
                              <ExternalLink size={14} />
                            </a>
                          )}
                          {selectedProject.githubUrl && (
                            <a
                              href={selectedProject.githubUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center justify-between p-3 rounded-xl bg-muted text-foreground font-bold font-mono text-xs border border-border hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                            >
                              {t("Source Code")}
                              <Github size={14} />
                            </a>
                          )}
                          {!selectedProject.liveUrl &&
                            !selectedProject.githubUrl && (
                              <p className="text-[10px] font-mono text-muted-foreground italic">
                                {t("Private / Internal")}
                              </p>
                            )}
                        </div>
                      </section>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex justify-center relative group/back">
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-16 bg-blue-500/10 blur-[30px] rounded-full pointer-events-none opacity-0 group-hover/back:opacity-100 transition-opacity duration-500" />
                  <button
                    onClick={() => setSelectedProject(null)}
                    className="group relative flex items-center justify-center gap-2 py-3 px-8 rounded-full overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-500/10 bg-card border border-border hover:border-blue-500/50"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-blue-500/0 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <div className="relative z-10 flex items-center gap-2 text-muted-foreground group-hover:text-blue-500 transition-colors duration-300">
                      <ChevronLeft
                        size={16}
                        className="group-hover:-translate-x-1 transition-transform duration-300"
                      />
                      <span className="tracking-widest uppercase text-[10px] font-bold font-mono">
                        {t("Back to Projects")}
                      </span>
                    </div>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </section>
  );
};

export default FeaturedProjects;
