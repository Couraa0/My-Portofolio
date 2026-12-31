import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import {
  ArrowUpRight,
  Building2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Code2,
  ExternalLink,
  Github,
  Layers,
  Sparkles,
  Trophy,
  X,
} from "lucide-react";
import {
  getAchievements,
  getProjects,
  type Achievement,
  type Project,
} from "@/lib/supabase";
import { projects as fallbackProjects } from "@/data/projects";
import { achievementsData as fallbackAchievements } from "@/data/achievements";
import { BIO_PROFILE } from "@/data/bioLinks";

export interface HighlightSlide {
  id: string;
  kind: "project" | "award";
  badge: string;
  title: string;
  meta: string;
  description: string;
  extraDescription?: string;
  outputs?: string[];
  tags: string[];
  image?: string;
  primaryUrl?: string;
  primaryLabel?: string;
  githubUrl?: string;
  issuer?: string;
  issueDate?: string;
  credentialId?: string;
}

interface FeaturedHighlightStripProps {
  isDark: boolean;
  onTrackClick?: (title: string, url: string) => void;
}

function buildFallbackSlides(): HighlightSlide[] {
  const projSlides: HighlightSlide[] = fallbackProjects
    .filter((p) => p.featured)
    .slice(0, 3)
    .map((p) => ({
      id: `fb-proj-${p.id}`,
      kind: "project",
      badge: "Featured Project",
      title: p.title,
      meta: p.role || "Featured Project",
      description: p.description,
      tags: Array.isArray(p.tech) ? p.tech : [],
      image: p.image,
      primaryUrl: p.liveUrl && p.liveUrl !== "#" ? p.liveUrl : `${BIO_PROFILE.portfolioUrl}/projects`,
      primaryLabel: p.liveUrlLabel || "Open Project",
      githubUrl: p.githubUrl && p.githubUrl !== "#" ? p.githubUrl : undefined,
    }));

  const awardSlides: HighlightSlide[] = fallbackAchievements
    .filter((a) => a.type.toLowerCase() === "award")
    .slice(0, 2)
    .map((a) => ({
      id: `fb-award-${a.id}`,
      kind: "award",
      badge: "Award Highlight",
      title: a.title,
      meta: `${a.issuer} · ${a.issueDate}`,
      description: `Awarded by ${a.issuer} (${a.issueDate}) in ${a.category}.`,
      tags: [a.category, a.type].filter(Boolean),
      image: a.image,
      primaryUrl:
        a.credentialUrl && a.credentialUrl !== "#"
          ? a.credentialUrl
          : `${BIO_PROFILE.portfolioUrl}/achievements`,
      primaryLabel: a.credentialUrl && a.credentialUrl !== "#" ? "Verify Credential" : "View Achievements",
      issuer: a.issuer,
      issueDate: a.issueDate,
      credentialId: a.credentialId,
    }));

  const combined: HighlightSlide[] = [];
  const max = Math.max(projSlides.length, awardSlides.length);
  for (let i = 0; i < max; i++) {
    if (projSlides[i]) combined.push(projSlides[i]);
    if (awardSlides[i]) combined.push(awardSlides[i]);
  }
  return combined;
}

export function FeaturedHighlightStrip({
  isDark,
  onTrackClick,
}: FeaturedHighlightStripProps) {
  const [slides, setSlides] = useState<HighlightSlide[]>(buildFallbackSlides);
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [slideDir, setSlideDir] = useState<1 | -1>(1);

  const selectedSlide = selectedIndex !== null ? slides[selectedIndex] ?? null : null;

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: "start",
    dragFree: false,
  });

  const navigateModal = useCallback(
    (direction: 1 | -1) => {
      if (selectedIndex === null || slides.length <= 1) return;
      setSlideDir(direction);
      const nextIdx = (selectedIndex + direction + slides.length) % slides.length;
      setSelectedIndex(nextIdx);
      emblaApi?.scrollTo(nextIdx);
    },
    [selectedIndex, slides.length, emblaApi]
  );

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedIndex(null);
      if (e.key === "ArrowLeft") navigateModal(-1);
      if (e.key === "ArrowRight") navigateModal(1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedIndex, navigateModal]);

  useEffect(() => {
    let active = true;
    Promise.all([getProjects(), getAchievements()])
      .then(([projectsData, achievementsData]) => {
        if (!active) return;

        const sortNewest = <T extends { created_at?: string }>(list: T[]) =>
          [...list].sort((a, b) => {
            const ta = a.created_at ? new Date(a.created_at).getTime() : 0;
            const tb = b.created_at ? new Date(b.created_at).getTime() : 0;
            return tb - ta;
          });

        const featuredProjects = (projectsData || []).filter((p: Project) => p.featured);
        const projectPool = sortNewest(
          featuredProjects.length > 0 ? featuredProjects : projectsData || []
        ).slice(0, 3);

        const awardItems = (achievementsData || []).filter(
          (a: Achievement) => a.type?.toLowerCase() === "award"
        );
        const awardPool = sortNewest(
          awardItems.length > 0 ? awardItems : achievementsData || []
        ).slice(0, 3);

        const projSlides: HighlightSlide[] = projectPool.map((p, idx) => ({
          id: `proj-${p.id ?? idx}`,
          kind: "project",
          badge: p.featured ? "Featured Project" : "Latest Project",
          title: p.title,
          meta: p.role || "Software & IT Project",
          description: p.description,
          extraDescription: p.additional_desc,
          outputs: p.project_output,
          tags: Array.isArray(p.tech) ? p.tech : [],
          image: p.image_url,
          primaryUrl:
            p.live_url && p.live_url !== "#"
              ? p.live_url
              : `${BIO_PROFILE.portfolioUrl}/projects`,
          primaryLabel: p.live_url_label || "Open Project",
          githubUrl: p.github_url && p.github_url !== "#" ? p.github_url : undefined,
        }));

        const achvSlides: HighlightSlide[] = awardPool.map((a, idx) => ({
          id: `award-${a.id ?? idx}`,
          kind: "award",
          badge: a.type?.toLowerCase() === "award" ? "Award Highlight" : "Latest Certification",
          title: a.title,
          meta: `${a.issuer} · ${a.issue_date}`,
          description: `Recognized by ${a.issuer} (${a.issue_date}) under ${a.category || a.type}.`,
          tags: [a.category, a.type].filter(Boolean) as string[],
          image: a.images && a.images.length > 0 ? a.images[0] : undefined,
          primaryUrl:
            a.credential_url && a.credential_url !== "#"
              ? a.credential_url
              : `${BIO_PROFILE.portfolioUrl}/achievements`,
          primaryLabel:
            a.credential_url && a.credential_url !== "#"
              ? "Verify Credential"
              : "View Achievements",
          issuer: a.issuer,
          issueDate: a.issue_date,
          credentialId: a.credential_id,
        }));

        const combined: HighlightSlide[] = [];
        const max = Math.max(projSlides.length, achvSlides.length);
        for (let i = 0; i < max; i++) {
          if (projSlides[i]) combined.push(projSlides[i]);
          if (achvSlides[i]) combined.push(achvSlides[i]);
        }

        if (combined.length > 0) {
          setSlides(combined);
        }
      })
      .catch(() => {
        // Keep fallback slides silently
      });

    return () => {
      active = false;
    };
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

  const handleModalPanEnd = (_e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (slides.length <= 1) return;
    if (info.offset.x <= -48 || info.velocity.x <= -350) {
      navigateModal(1);
    } else if (info.offset.x >= 48 || info.velocity.x >= 350) {
      navigateModal(-1);
    }
  };

  const cardSurfaceStyle = isDark
    ? {
        background: "#16171d",
        border: "1px solid #272932",
        boxShadow:
          "0 12px 34px -14px rgba(0, 0, 0, 0.62), 0 2px 8px rgba(0, 0, 0, 0.35)",
      }
    : {
        background: "#ffffff",
        border: "1px solid #ebecef",
        boxShadow:
          "0 2px 10px rgba(15, 23, 42, 0.025), 0 14px 34px -16px rgba(15, 23, 42, 0.06)",
      };

  if (slides.length === 0) return null;

  return (
    <>
      <div className="rounded-[20px] sm:rounded-[24px] p-3.5 sm:p-5" style={cardSurfaceStyle}>
        {/* Carousel Header */}
        <div className="flex items-center justify-between gap-2 mb-2.5 sm:mb-3">
          <div className="flex items-center gap-2">
            <span
              className="w-6 h-6 sm:w-7 sm:h-7 rounded-[9px] sm:rounded-[10px] flex items-center justify-center shadow-2xs shrink-0"
              style={{
                background: "var(--p-obsidian)",
                color: "var(--p-obsidian-on)",
              }}
            >
              <Sparkles size={12} />
            </span>
            <div className="text-left">
              <h2 className="font-heading font-extrabold text-xs sm:text-sm text-foreground leading-tight m-0">
                Featured Highlights
              </h2>
              <p className="text-[10px] sm:text-[10.5px] text-muted-foreground m-0">
                Swipe projects &amp; awards · Tap for details
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={() => emblaApi?.scrollPrev()}
              aria-label="Previous highlight"
              className="w-6 h-6 sm:w-7 sm:h-7 rounded-full border border-border bg-secondary hover:bg-[var(--p-obsidian)] hover:text-[var(--p-obsidian-on)] hover:border-transparent flex items-center justify-center text-foreground transition-colors cursor-pointer"
            >
              <ChevronLeft size={13} />
            </button>
            <button
              type="button"
              onClick={() => emblaApi?.scrollNext()}
              aria-label="Next highlight"
              className="w-6 h-6 sm:w-7 sm:h-7 rounded-full border border-border bg-secondary hover:bg-[var(--p-obsidian)] hover:text-[var(--p-obsidian-on)] hover:border-transparent flex items-center justify-center text-foreground transition-colors cursor-pointer"
            >
              <ChevronRight size={13} />
            </button>
          </div>
        </div>

        {/* Embla Swipe Viewport */}
        <div ref={emblaRef} className="overflow-hidden cursor-grab active:cursor-grabbing rounded-xl sm:rounded-2xl">
          <div className="flex -ml-2.5 sm:-ml-3 items-stretch">
            {slides.map((slide, idx) => {
              const isAward = slide.kind === "award";
              return (
                <div key={slide.id} className="flex-[0_0_100%] md:flex-[0_0_50%] min-w-0 pl-2.5 sm:pl-3 flex">
                  <button
                    type="button"
                    onClick={() => {
                      setSlideDir(1);
                      setSelectedIndex(idx);
                      onTrackClick?.(`Detail Open: ${slide.title}`, slide.primaryUrl || BIO_PROFILE.portfolioUrl);
                    }}
                    className="group w-full text-left studio-subcard hover:border-foreground/25 p-2.5 sm:p-3.5 transition-all flex items-center gap-2.5 sm:gap-3.5 cursor-pointer"
                  >
                    {/* Thumbnail or Icon Tile */}
                    <div
                      className="w-[54px] h-[54px] sm:w-[74px] sm:h-[74px] rounded-[11px] sm:rounded-[14px] overflow-hidden shrink-0 border border-border flex items-center justify-center"
                      style={{
                        background: isAward
                          ? "linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)"
                          : "var(--p-accent-gradient)",
                      }}
                    >
                      {slide.image ? (
                        <img
                          src={slide.image}
                          alt={slide.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                      ) : isAward ? (
                        <Trophy size={19} className="text-white" />
                      ) : (
                        <Layers size={19} className="text-white" />
                      )}
                    </div>

                    {/* Slide Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-0.5 sm:mb-1">
                        <span
                          className={`inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-full text-[9px] sm:text-[9.5px] font-semibold ${
                            isAward
                              ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/25"
                              : "studio-badge-accent"
                          }`}
                        >
                          {isAward ? <Trophy size={8.5} /> : <Layers size={8.5} />}
                          <span>{slide.badge}</span>
                        </span>
                      </div>

                      <h3 className="font-heading font-bold text-xs sm:text-[13.5px] text-foreground truncate m-0">
                        {slide.title}
                      </h3>
                      <p className="text-[10.5px] sm:text-[11px] text-muted-foreground truncate mt-0.5 m-0">
                        {slide.meta}
                      </p>

                      {slide.tags.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1 mt-1.5 sm:mt-2">
                          {slide.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="text-[9px] sm:text-[9.5px] font-semibold px-1.5 sm:px-2 py-0.5 rounded-full bg-card border border-border text-muted-foreground"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl border border-border bg-card flex items-center justify-center text-muted-foreground group-hover:bg-[var(--p-obsidian)] group-hover:text-[var(--p-obsidian-on)] group-hover:border-transparent transition-colors shrink-0">
                      <ArrowUpRight size={13.5} />
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dot Indicators */}
        {slides.length > 1 && (
          <div className="flex items-center justify-center gap-1.5 mt-2.5 sm:mt-3">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => emblaApi?.scrollTo(idx)}
                aria-label={`Go to highlight ${idx + 1}`}
                className={`carousel-dot ${activeIndex === idx ? "active" : ""}`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Swipeable & Arrow-Navigable Highlight Detail Modal */}
      <AnimatePresence>
        {selectedSlide && selectedIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              onPanEnd={handleModalPanEnd}
              style={{ touchAction: "pan-y" }}
              className="relative w-full max-w-md studio-bento-card overflow-hidden text-left select-none"
            >
              {/* Top Overlay Controls: Counter & Close */}
              <div className="absolute top-3.5 left-3.5 right-3.5 z-20 flex items-center justify-between pointer-events-none">
                {slides.length > 1 ? (
                  <span className="pointer-events-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-black/65 text-white backdrop-blur-md border border-white/20 shadow-sm">
                    <span>{selectedIndex + 1}</span>
                    <span className="opacity-60">/</span>
                    <span className="opacity-85">{slides.length}</span>
                  </span>
                ) : (
                  <span />
                )}

                <button
                  type="button"
                  onClick={() => setSelectedIndex(null)}
                  aria-label="Close detail modal"
                  className="pointer-events-auto w-8 h-8 rounded-full bg-card/90 border border-border flex items-center justify-center text-foreground hover:bg-[var(--p-obsidian)] hover:text-[var(--p-obsidian-on)] transition-colors shadow-md cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Left / Right Floating Arrow Buttons on Media */}
              {slides.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => navigateModal(-1)}
                    aria-label="Previous highlight detail"
                    className="absolute left-3 top-28 z-20 w-8 h-8 rounded-full bg-card/90 border border-border flex items-center justify-center text-foreground hover:bg-[var(--p-obsidian)] hover:text-[var(--p-obsidian-on)] transition-all shadow-md active:scale-90 cursor-pointer"
                  >
                    <ChevronLeft size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateModal(1)}
                    aria-label="Next highlight detail"
                    className="absolute right-3 top-28 z-20 w-8 h-8 rounded-full bg-card/90 border border-border flex items-center justify-center text-foreground hover:bg-[var(--p-obsidian)] hover:text-[var(--p-obsidian-on)] transition-all shadow-md active:scale-90 cursor-pointer"
                  >
                    <ChevronRight size={15} />
                  </button>
                </>
              )}

              {/* Animated Swipe Content */}
              <AnimatePresence mode="wait" custom={slideDir}>
                <motion.div
                  key={selectedSlide.id}
                  custom={slideDir}
                  initial={{ opacity: 0, x: slideDir * 36 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: slideDir * -36 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                >
                  {/* Media Preview */}
                  <div className="w-full bg-secondary overflow-hidden border-b border-border">
                    {selectedSlide.image ? (
                      <img
                        src={selectedSlide.image}
                        alt={selectedSlide.title}
                        className="w-full h-52 sm:h-56 object-contain sm:object-cover pointer-events-none"
                        draggable={false}
                      />
                    ) : (
                      <div
                        className="h-44 w-full flex items-center justify-center"
                        style={{
                          background:
                            selectedSlide.kind === "award"
                              ? "linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)"
                              : "var(--p-accent-gradient)",
                        }}
                      >
                        {selectedSlide.kind === "award" ? (
                          <Trophy size={40} className="text-white" />
                        ) : (
                          <Layers size={40} className="text-white" />
                        )}
                      </div>
                    )}
                  </div>

                  {/* Detail Content */}
                  <div className="p-4 sm:p-5 space-y-3.5 sm:space-y-4">
                    <div>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold mb-2 ${
                          selectedSlide.kind === "award"
                            ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/25"
                            : "studio-badge-accent"
                        }`}
                      >
                        {selectedSlide.kind === "award" ? <Trophy size={10} /> : <Layers size={10} />}
                        <span>{selectedSlide.badge}</span>
                      </span>

                      <h3 className="font-heading font-extrabold text-base sm:text-lg text-foreground leading-snug m-0">
                        {selectedSlide.title}
                      </h3>

                      {selectedSlide.kind === "project" && selectedSlide.meta && (
                        <p className="text-xs font-medium text-muted-foreground mt-1 m-0">
                          {selectedSlide.meta}
                        </p>
                      )}
                    </div>

                    {/* PROJECT DETAILS: Tech Stack + Action Link Buttons */}
                    {selectedSlide.kind === "project" && (
                      <>
                        {selectedSlide.tags.length > 0 && (
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground">
                              <Code2 size={13} style={{ color: "var(--p-accent)" }} />
                              <span>Tech Stack</span>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {selectedSlide.tags.map((tech) => (
                                <span
                                  key={tech}
                                  className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-secondary border border-border text-foreground"
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          {selectedSlide.primaryUrl && (
                            <a
                              href={selectedSlide.primaryUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() =>
                                onTrackClick?.(
                                  `Modal Open Project: ${selectedSlide.title}`,
                                  selectedSlide.primaryUrl!
                                )
                              }
                              className="flex-1 min-w-[140px] studio-btn-accent px-4 py-2.5 text-xs"
                            >
                              <span>{selectedSlide.primaryLabel || "Open Project"}</span>
                              <ExternalLink size={13} />
                            </a>
                          )}

                          {selectedSlide.githubUrl && (
                            <a
                              href={selectedSlide.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() =>
                                onTrackClick?.(
                                  `Modal GitHub: ${selectedSlide.title}`,
                                  selectedSlide.githubUrl!
                                )
                              }
                              className="studio-btn-obsidian px-4 py-2.5 text-xs"
                            >
                              <Github size={13} />
                              <span>Source Code</span>
                            </a>
                          )}
                        </div>
                      </>
                    )}

                    {/* AWARD DETAILS: Issuer & Date */}
                    {selectedSlide.kind === "award" && (
                      <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
                        <div className="studio-subcard p-2.5 sm:p-3">
                          <div className="flex items-center gap-1.5 text-[10px] sm:text-[10.5px] font-semibold text-muted-foreground mb-1">
                            <Building2 size={11.5} className="text-amber-500 shrink-0" />
                            <span>Pemberi Award</span>
                          </div>
                          <p className="text-[11.5px] sm:text-xs font-bold text-foreground leading-snug m-0">
                            {selectedSlide.issuer || "—"}
                          </p>
                        </div>

                        <div className="studio-subcard p-2.5 sm:p-3">
                          <div className="flex items-center gap-1.5 text-[10px] sm:text-[10.5px] font-semibold text-muted-foreground mb-1">
                            <Calendar size={11.5} style={{ color: "var(--p-accent)" }} className="shrink-0" />
                            <span>Tanggal</span>
                          </div>
                          <p className="text-[11.5px] sm:text-xs font-bold text-foreground leading-snug m-0">
                            {selectedSlide.issueDate || "—"}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Bottom Swipe / Arrow Navigation Bar */}
              {slides.length > 1 && (
                <div className="px-5 py-3 border-t border-border bg-secondary/65 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => navigateModal(-1)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold text-foreground hover:bg-card transition-colors cursor-pointer"
                  >
                    <ChevronLeft size={14} />
                    <span>Prev</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    {slides.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setSlideDir(idx >= selectedIndex ? 1 : -1);
                          setSelectedIndex(idx);
                          emblaApi?.scrollTo(idx);
                        }}
                        aria-label={`View detail ${idx + 1}`}
                        className={`carousel-dot ${selectedIndex === idx ? "active" : ""}`}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => navigateModal(1)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold text-foreground hover:bg-card transition-colors cursor-pointer"
                  >
                    <span>Next</span>
                    <ChevronRight size={14} />
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
