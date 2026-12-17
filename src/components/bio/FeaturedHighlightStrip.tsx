import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Award,
  ChevronLeft,
  ChevronRight,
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
      tags: p.tech.slice(0, 4),
      image: p.image,
      primaryUrl: p.liveUrl && p.liveUrl !== "#" ? p.liveUrl : `${BIO_PROFILE.portfolioUrl}/projects`,
      primaryLabel: p.liveUrlLabel || "Open Project",
      githubUrl: p.githubUrl,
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
  const [selectedSlide, setSelectedSlide] = useState<HighlightSlide | null>(null);

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: "start",
    dragFree: false,
  });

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
          tags: Array.isArray(p.tech) ? p.tech.slice(0, 5) : [],
          image: p.image_url,
          primaryUrl:
            p.live_url && p.live_url !== "#"
              ? p.live_url
              : `${BIO_PROFILE.portfolioUrl}/projects`,
          primaryLabel: p.live_url_label || "Open Project",
          githubUrl: p.github_url,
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

  const cardSurfaceStyle = isDark
    ? {
        background:
          "linear-gradient(145deg, rgba(14, 34, 70, 0.85) 0%, rgba(7, 20, 44, 0.78) 100%)",
        backdropFilter: "blur(24px) saturate(170%)",
        WebkitBackdropFilter: "blur(24px) saturate(170%)",
        border: "1px solid rgba(125, 211, 252, 0.24)",
        boxShadow:
          "0 20px 45px -15px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.14)",
      }
    : {
        background: "rgba(255, 255, 255, 0.96)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        border: "1px solid rgba(255, 255, 255, 1)",
        boxShadow:
          "0 18px 42px -14px rgba(3, 105, 161, 0.26), inset 0 1px 0 rgba(255, 255, 255, 1)",
      };

  if (slides.length === 0) return null;

  return (
    <>
      <div className="rounded-3xl p-4 sm:p-5" style={cardSurfaceStyle}>
        {/* Carousel Header */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span
              className="w-7 h-7 rounded-xl flex items-center justify-center text-white shadow-sm"
              style={{
                background: "linear-gradient(135deg, #2563eb 0%, #0ea5e9 100%)",
              }}
            >
              <Sparkles size={13} />
            </span>
            <div className="text-left">
              <h2 className="font-heading font-extrabold text-sm text-slate-900 dark:text-white leading-tight">
                Featured Highlights
              </h2>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                Swipe projects & awards · Tap to view details
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => emblaApi?.scrollPrev()}
              aria-label="Previous highlight"
              className="w-7 h-7 rounded-full border border-slate-200 dark:border-sky-400/25 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-200 transition-colors"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              onClick={() => emblaApi?.scrollNext()}
              aria-label="Next highlight"
              className="w-7 h-7 rounded-full border border-slate-200 dark:border-sky-400/25 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-200 transition-colors"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        {/* Embla Swipe Viewport */}
        <div ref={emblaRef} className="overflow-hidden cursor-grab active:cursor-grabbing rounded-2xl">
          <div className="flex">
            {slides.map((slide) => {
              const isAward = slide.kind === "award";
              return (
                <div key={slide.id} className="flex-[0_0_100%] min-w-0 pr-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSlide(slide);
                      onTrackClick?.(`Detail Open: ${slide.title}`, slide.primaryUrl || BIO_PROFILE.portfolioUrl);
                    }}
                    className="group w-full text-left rounded-2xl p-3.5 bg-slate-50/90 dark:bg-slate-950/60 border border-slate-200/90 dark:border-sky-400/20 hover:border-blue-400 dark:hover:border-sky-400/50 transition-all flex items-center gap-3.5"
                  >
                    {/* Thumbnail or Icon Tile */}
                    <div
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden shrink-0 border border-slate-200/80 dark:border-sky-400/20 flex items-center justify-center"
                      style={{
                        background: isAward
                          ? "linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)"
                          : "linear-gradient(135deg, #2563eb 0%, #0ea5e9 100%)",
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
                        <Trophy size={24} className="text-white" />
                      ) : (
                        <Layers size={24} className="text-white" />
                      )}
                    </div>

                    {/* Slide Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider"
                          style={{
                            backgroundColor: isAward
                              ? "rgba(245, 158, 11, 0.14)"
                              : "rgba(37, 99, 235, 0.12)",
                            color: isAward ? "#d97706" : "#1d4ed8",
                          }}
                        >
                          {isAward ? <Trophy size={9} /> : <Layers size={9} />}
                          {slide.badge}
                        </span>
                      </div>

                      <h3 className="font-heading font-bold text-sm text-slate-900 dark:text-white truncate group-hover:text-blue-700 dark:group-hover:text-sky-300 transition-colors">
                        {slide.title}
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {slide.meta}
                      </p>

                      {slide.tags.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1 mt-2">
                          {slide.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-sky-400/15 text-slate-600 dark:text-slate-300"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="w-8 h-8 rounded-xl border border-slate-200 dark:border-sky-400/25 bg-white dark:bg-slate-900 flex items-center justify-center text-slate-500 dark:text-slate-300 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 transition-colors shrink-0">
                      <ArrowUpRight size={15} />
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dot Indicators */}
        {slides.length > 1 && (
          <div className="flex items-center justify-center gap-1.5 mt-3">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => emblaApi?.scrollTo(idx)}
                aria-label={`Go to highlight ${idx + 1}`}
                className="h-1.5 rounded-full transition-all duration-300"
                style={{
                  width: activeIndex === idx ? 20 : 6,
                  backgroundColor:
                    activeIndex === idx
                      ? "#2563eb"
                      : isDark
                        ? "rgba(148, 163, 184, 0.35)"
                        : "rgba(148, 163, 184, 0.45)",
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Highlight Detail Modal */}
      <AnimatePresence>
        {selectedSlide && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedSlide(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-sky-400/25 shadow-2xl overflow-hidden text-left"
            >
              {/* Cover Image */}
              {selectedSlide.image && (
                <div className="relative h-44 w-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <img
                    src={selectedSlide.image}
                    alt={selectedSlide.title}
                    className="w-full h-full object-cover"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(to top, rgba(15, 23, 42, 0.65), transparent 60%)",
                    }}
                  />
                </div>
              )}

              <button
                type="button"
                onClick={() => setSelectedSlide(null)}
                aria-label="Close detail modal"
                className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-sky-400/25 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-white transition-colors shadow-md"
              >
                <X size={16} />
              </button>

              <div className="p-5 sm:p-6">
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider"
                  style={{
                    backgroundColor:
                      selectedSlide.kind === "award"
                        ? "rgba(245, 158, 11, 0.14)"
                        : "rgba(37, 99, 235, 0.12)",
                    color: selectedSlide.kind === "award" ? "#d97706" : "#1d4ed8",
                  }}
                >
                  {selectedSlide.kind === "award" ? <Award size={11} /> : <Layers size={11} />}
                  {selectedSlide.badge}
                </span>

                <h3 className="font-heading font-extrabold text-lg sm:text-xl text-slate-900 dark:text-white mt-2">
                  {selectedSlide.title}
                </h3>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                  {selectedSlide.meta}
                </p>

                {selectedSlide.credentialId && (
                  <p className="text-[11px] font-mono text-blue-700 dark:text-sky-400 mt-1.5">
                    Credential ID: {selectedSlide.credentialId}
                  </p>
                )}

                <p className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 mt-3 leading-relaxed">
                  {selectedSlide.description}
                </p>

                {selectedSlide.extraDescription && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                    {selectedSlide.extraDescription}
                  </p>
                )}

                {selectedSlide.outputs && selectedSlide.outputs.length > 0 && (
                  <ul className="mt-3 space-y-1 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
                    {selectedSlide.outputs.slice(0, 3).map((out, i) => (
                      <li key={i}>{out}</li>
                    ))}
                  </ul>
                )}

                {selectedSlide.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {selectedSlide.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-sky-400/20 text-slate-700 dark:text-slate-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-5 flex flex-wrap gap-2">
                  {selectedSlide.primaryUrl && (
                    <a
                      href={selectedSlide.primaryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        onTrackClick?.(
                          `Modal CTA: ${selectedSlide.title}`,
                          selectedSlide.primaryUrl!
                        )
                      }
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 px-4 text-xs font-bold text-white shadow-md shadow-blue-500/25 hover:opacity-95 transition-opacity"
                      style={{
                        background: "linear-gradient(135deg, #1d4ed8 0%, #0ea5e9 100%)",
                      }}
                    >
                      <span>{selectedSlide.primaryLabel || "Open Details"}</span>
                      <ExternalLink size={13} />
                    </a>
                  )}

                  {selectedSlide.githubUrl && selectedSlide.githubUrl !== "#" && (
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
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 px-3.5 text-xs font-bold border border-slate-200 dark:border-sky-400/25 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-white hover:bg-slate-200/70 transition-colors"
                    >
                      <Github size={14} />
                      <span>Code</span>
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
