import { useState, useEffect, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import {
  Sparkles,
  Trophy,
  FolderKanban,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Loader2,
  Star,
  Award,
  QrCode,
  RotateCcw,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { Link } from "react-router-dom";
import useEmblaCarousel from "embla-carousel-react";
import { getProjects, getAchievements } from "@/lib/supabase";
import { TiltGlassCard } from "@/components/bio/TiltGlassCard";
import { getBioWhiteCardStyle, useIsDark } from "@/lib/bioSurface";

export interface HeroSlideItem {
  id: string;
  type: "project" | "achievement";
  title: string;
  subtitle: string;
  badge: string;
  image?: string;
  tags: string[];
  link?: string;
  isExternalLink?: boolean;
}

const AUTOPLAY_DELAY = 4500;

export const HeroBanner = () => {
  const isDark = useIsDark();
  const [slides, setSlides] = useState<HeroSlideItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [qrTarget, setQrTarget] = useState<"portfolio" | "bio" | "linkedin">("portfolio");
  const autoplayTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: "start",
    skipSnaps: false,
  });

  useEffect(() => {
    Promise.all([getProjects(), getAchievements()])
      .then(([projectsData, achievementsData]) => {
        const projectSlides: HeroSlideItem[] = projectsData
          .filter((p) => p.featured)
          .slice(0, 3)
          .map((p) => ({
            id: `proj-${p.id}`,
            type: "project",
            title: p.title,
            subtitle: p.description,
            badge: "Featured Project",
            image: p.image_url,
            tags: p.tech ? p.tech.slice(0, 4) : [],
            link: `/projects`,
            isExternalLink: false,
          }));

        const achievementSlides: HeroSlideItem[] = achievementsData
          .filter(
            (a) =>
              a.type?.toLowerCase() === "award" ||
              a.type?.toLowerCase() === "professional" ||
              a.type?.toLowerCase() === "profesional"
          )
          .slice(0, 3)
          .map((a) => ({
            id: `achv-${a.id}`,
            type: "achievement",
            title: a.title,
            subtitle: `${a.issuer} • ${a.issue_date}`,
            badge: a.type?.toLowerCase() === "award" ? "Award Highlight" : "Certification",
            image: a.images && a.images.length > 0 ? a.images[0] : undefined,
            tags: [a.category || a.type],
            link: a.credential_url && a.credential_url !== "#" ? a.credential_url : "/achievements",
            isExternalLink: Boolean(a.credential_url && a.credential_url !== "#"),
          }));

        // Interleave projects and achievements (e.g. P1, A1, P2, A2)
        const combined: HeroSlideItem[] = [];
        const maxLength = Math.max(projectSlides.length, achievementSlides.length);
        for (let i = 0; i < maxLength; i++) {
          if (projectSlides[i]) combined.push(projectSlides[i]);
          if (achievementSlides[i]) combined.push(achievementSlides[i]);
        }

        setSlides(combined);
      })
      .catch((e) => console.error("Error loading hero banner slides:", e))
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

  const startAutoplay = useCallback(() => {
    if (autoplayTimer.current) clearTimeout(autoplayTimer.current);
    autoplayTimer.current = setTimeout(() => {
      if (emblaApi) emblaApi.scrollNext();
    }, AUTOPLAY_DELAY);
  }, [emblaApi]);

  const stopAutoplay = useCallback(() => {
    if (autoplayTimer.current) {
      clearTimeout(autoplayTimer.current);
      autoplayTimer.current = null;
    }
  }, []);

  useEffect(() => {
    if (!emblaApi || isHovered) return;
    startAutoplay();
    emblaApi.on("select", startAutoplay);
    return () => {
      stopAutoplay();
      emblaApi.off("select", startAutoplay);
    };
  }, [emblaApi, isHovered, startAutoplay, stopAutoplay]);

  const scrollTo = useCallback(
    (index: number) => emblaApi && emblaApi.scrollTo(index),
    [emblaApi]
  );

  const qrOptions = {
    portfolio: { label: "Portfolio", url: "https://mrakha.my.id" },
    bio: { label: "Links Hub", url: "https://bio.mrakha.my.id" },
    linkedin: { label: "LinkedIn", url: "https://www.linkedin.com/in/rakha05/" },
  } as const;

  if (loading) {
    return (
      <div
        className="w-full h-[240px] sm:h-[300px] lg:h-[430px] rounded-3xl animate-pulse flex items-center justify-center"
        style={getBioWhiteCardStyle(isDark)}
      >
        <Loader2 className="animate-spin text-blue-500" size={24} />
      </div>
    );
  }

  if (slides.length === 0) return null;

  return (
    <div
      className="relative w-full max-w-[550px] xl:max-w-[600px] mx-auto group/heroBanner"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <TiltGlassCard
        maxTilt={3.2}
        glowColor="rgba(56, 189, 248, 0.25)"
        className="rounded-3xl"
      >
        {/* Crisp White Glass Showcase Card */}
        <div
          className="relative rounded-3xl p-2.5 sm:p-3 overflow-hidden"
          style={getBioWhiteCardStyle(isDark)}
        >
          {/* Mini Browser Header + Quick QR Flip Toggle */}
          <div className="flex items-center justify-between gap-2 px-2 pb-2.5">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: "#fb7185" }} />
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: "#fbbf24" }} />
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: "#34d399" }} />
              <span className="ml-1.5 text-[10px] font-mono font-semibold text-muted-foreground hidden sm:inline">
                {showQr ? "quick-share.qr" : "mrakha.my.id/highlights"}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowQr((v) => !v)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border border-slate-200 dark:border-sky-400/25 bg-slate-50 dark:bg-slate-800/80 text-blue-700 dark:text-sky-300 hover:bg-blue-50 dark:hover:bg-sky-500/15 transition-colors cursor-pointer"
            >
              {showQr ? (
                <>
                  <RotateCcw size={11} />
                  <span>Showcase</span>
                </>
              ) : (
                <>
                  <QrCode size={11} />
                  <span>Share QR</span>
                </>
              )}
            </button>
          </div>

          {showQr ? (
            <div className="h-[210px] sm:h-[260px] lg:h-[370px] rounded-2xl bg-slate-50/90 dark:bg-slate-950/60 border border-slate-200/80 dark:border-sky-400/20 p-5 flex flex-col items-center justify-center text-center gap-3">
              <div className="inline-flex items-center p-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-sky-400/20">
                {(Object.keys(qrOptions) as Array<keyof typeof qrOptions>).map((key) => {
                  const active = qrTarget === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setQrTarget(key)}
                      className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                        active ? "text-white shadow-sm" : "text-muted-foreground hover:text-foreground"
                      }`}
                      style={
                        active
                          ? { background: "linear-gradient(135deg, #2563eb 0%, #0ea5e9 100%)" }
                          : undefined
                      }
                    >
                      {qrOptions[key].label}
                    </button>
                  );
                })}
              </div>

              <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-md">
                <QRCodeSVG
                  value={qrOptions[qrTarget].url}
                  size={144}
                  bgColor="#ffffff"
                  fgColor="#0f172a"
                  level="M"
                />
              </div>

              <p className="text-[11px] font-mono text-muted-foreground">
                {qrOptions[qrTarget].url}
              </p>
            </div>
          ) : (
            <div className="relative">
              <div ref={emblaRef} className="overflow-hidden rounded-2xl">
                <div className="flex">
                  {slides.map((slide, i) => {
                    const isProject = slide.type === "project";
                    const isLoaded =
                      activeIndex === i ||
                      Math.abs(activeIndex - i) <= 1 ||
                      (activeIndex === 0 && i === slides.length - 1) ||
                      (activeIndex === slides.length - 1 && i === 0);

                    return (
                      <div key={slide.id} className="flex-[0_0_100%] min-w-0">
                        <div className="relative h-[210px] sm:h-[260px] lg:h-[370px] w-full rounded-2xl overflow-hidden bg-slate-900 border border-slate-200/40 dark:border-sky-400/20">
                          {slide.image && isLoaded ? (
                            <img
                              src={slide.image}
                              alt={slide.title}
                              className="w-full h-full object-cover"
                              loading="lazy"
                            />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center bg-muted/40 text-muted-foreground">
                              {isProject ? <FolderKanban size={48} /> : <Trophy size={48} />}
                            </div>
                          )}

                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent pointer-events-none" />

                          {/* Header Badges */}
                          <div className="absolute top-3 left-3 right-3 lg:top-4 lg:left-4 lg:right-4 flex items-center justify-between z-10">
                            <span
                              className="inline-flex items-center gap-1 px-2.5 py-0.5 lg:gap-1.5 lg:px-3 lg:py-1 rounded-full text-[8px] lg:text-[10px] font-extrabold uppercase tracking-wider text-white backdrop-blur-md shadow-lg"
                              style={{ background: "linear-gradient(135deg, #2563eb 0%, #0ea5e9 100%)" }}
                            >
                              {isProject ? (
                                <Star size={10} fill="currentColor" strokeWidth={0} />
                              ) : (
                                <Award size={10} />
                              )}
                              {slide.badge}
                            </span>

                            <span className="px-2 py-0.5 lg:px-2.5 lg:py-1 rounded-full text-[8px] lg:text-[10px] font-mono font-bold text-white/90 bg-black/50 backdrop-blur-md border border-white/15">
                              {String(i + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
                            </span>
                          </div>

                          {/* Content Overlay */}
                          <div className="absolute bottom-0 left-0 right-0 p-3.5 lg:p-6 z-10 text-left space-y-1.5 lg:space-y-2.5">
                            <div className="flex flex-wrap gap-1.5">
                              {slide.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="px-2 py-0.5 lg:px-2.5 text-[8px] lg:text-[9px] font-bold font-mono uppercase tracking-wider text-sky-200 bg-sky-500/25 backdrop-blur-md rounded-md border border-sky-400/25"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>

                            <div>
                              <h3 className="font-heading text-sm lg:text-xl font-extrabold text-white line-clamp-1 leading-snug">
                                {slide.title}
                              </h3>
                              <p className="text-[10px] lg:text-xs text-white/75 line-clamp-1 lg:line-clamp-2 leading-relaxed mt-0.5">
                                {slide.subtitle}
                              </p>
                            </div>

                            <div className="pt-1 flex items-center justify-between">
                              {slide.link && slide.isExternalLink ? (
                                <a
                                  href={slide.link}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 px-3 py-1.5 lg:gap-1.5 lg:px-4 lg:py-2 rounded-full text-[9px] lg:text-[10px] font-bold font-mono text-white transition-all duration-300 shadow-md"
                                  style={{ background: "linear-gradient(135deg, #2563eb 0%, #0ea5e9 100%)" }}
                                >
                                  <span>Verify Credential</span>
                                  <ExternalLink size={11} />
                                </a>
                              ) : (
                                <Link
                                  to={slide.link || "/projects"}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 lg:gap-1.5 lg:px-4 lg:py-2 rounded-full text-[9px] lg:text-[10px] font-bold font-mono text-white transition-all duration-300 shadow-md"
                                  style={{ background: "linear-gradient(135deg, #2563eb 0%, #0ea5e9 100%)" }}
                                >
                                  <span>Explore {isProject ? "Project" : "Achievement"}</span>
                                  <ArrowRight size={11} />
                                </Link>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Prev / Next Buttons */}
              <button
                onClick={() => emblaApi?.scrollPrev()}
                className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/90 dark:bg-slate-900/80 border border-white dark:border-sky-400/25 text-slate-900 dark:text-white flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all duration-300 opacity-85 sm:opacity-0 sm:group-hover/heroBanner:opacity-100 hover:scale-110 shadow-md"
                aria-label="Previous slide"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={() => emblaApi?.scrollNext()}
                className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/90 dark:bg-slate-900/80 border border-white dark:border-sky-400/25 text-slate-900 dark:text-white flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all duration-300 opacity-85 sm:opacity-0 sm:group-hover/heroBanner:opacity-100 hover:scale-110 shadow-md"
                aria-label="Next slide"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      </TiltGlassCard>

      {/* Dots Indicator inside subtle white pill */}
      {!showQr && (
        <div className="flex items-center justify-center mt-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/85 dark:bg-slate-900/75 border border-white dark:border-sky-400/20 shadow-sm">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => scrollTo(i)}
                className={`carousel-dot ${activeIndex === i ? "active" : ""}`}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
