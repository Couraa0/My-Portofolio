import { useState, useEffect, useCallback, useRef } from "react";
import {
  Award,
  ArrowRight,
  Trophy,
  ChevronLeft,
  ChevronRight,
  Medal,
  ExternalLink,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import useEmblaCarousel from "embla-carousel-react";
import AnimatedSection from "@/components/common/AnimatedSection";
import SectionHeader from "@/components/common/SectionHeader";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getAchievements,
  type Achievement as DBAchievement,
} from "@/lib/supabase";

interface Achievement {
  id: string;
  title: string;
  issuer: string;
  issueDate: string;
  credentialId?: string;
  credentialUrl?: string;
  images: string[];
  type: string;
  category: string;
}

function adaptAchievement(a: DBAchievement): Achievement {
  return {
    id: a.id!,
    title: a.title,
    issuer: a.issuer,
    issueDate: a.issue_date,
    credentialId: a.credential_id,
    credentialUrl: a.credential_url,
    images: a.images || [],
    type: a.type,
    category: a.category,
  };
}

const AUTO_SCROLL_DELAY = 4000;

export const HomeAchievements = () => {
  const { t } = useTranslation();
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const autoScrollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: "start",
    slidesToScroll: 1,
  });

  useEffect(() => {
    getAchievements()
      .then((data) => {
        const mapped = data.map(adaptAchievement);
        const filtered = mapped.filter(
          (a) =>
            a.type?.toLowerCase() === "professional" ||
            a.type?.toLowerCase() === "profesional" ||
            a.type?.toLowerCase() === "award"
        );
        setAchievements(filtered);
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

  const startAutoScroll = useCallback(() => {
    if (autoScrollTimer.current) clearTimeout(autoScrollTimer.current);
    autoScrollTimer.current = setTimeout(() => {
      if (emblaApi) emblaApi.scrollNext();
    }, AUTO_SCROLL_DELAY);
  }, [emblaApi]);

  const stopAutoScroll = useCallback(() => {
    if (autoScrollTimer.current) {
      clearTimeout(autoScrollTimer.current);
      autoScrollTimer.current = null;
    }
  }, []);

  useEffect(() => {
    if (!emblaApi || isHovered) return;
    startAutoScroll();
    emblaApi.on("select", startAutoScroll);
    return () => {
      stopAutoScroll();
      emblaApi.off("select", startAutoScroll);
    };
  }, [emblaApi, isHovered, startAutoScroll, stopAutoScroll]);

  const scrollTo = useCallback(
    (index: number) => emblaApi && emblaApi.scrollTo(index),
    [emblaApi]
  );

  return (
    <section
      id="home-achievements"
      className="py-5 sm:py-12 bg-background relative z-10 overflow-hidden text-left"
    >
      <div className="container mx-auto px-3.5 sm:px-6 max-w-6xl relative z-10">
        <SectionHeader
          icon={<Trophy size={18} />}
          title={t("Achievements")}
          subtitle={t("Achievements Subtitle")}
          mascotSrc="/Coura.webp"
          mascotAlt="Coura mascot standing proud"
          className="mb-4 sm:mb-6"
        />

        {/* Finexy KPI Summary Bento Pills (Compact Horizontal Strip on Mobile) */}
        {!loading && !error && achievements.length > 0 && (
          <AnimatedSection delay={0.04}>
            <div className="flex overflow-x-auto no-scrollbar items-center gap-1.5 sm:gap-2.5 mb-4 sm:mb-6 flex-nowrap sm:flex-wrap">
              {Array.from(
                achievements.reduce((map, item) => {
                  const key = item.type || "Certification";
                  map.set(key, (map.get(key) || 0) + 1);
                  return map;
                }, new Map<string, number>())
              ).map(([type, count], idx) => {
                const lower = type.toLowerCase();
                let emoji = "🏅";
                if (lower.includes("award")) emoji = "🏆";
                else if (lower.includes("certif")) emoji = "📜";
                else if (lower.includes("course")) emoji = "🎓";
                else if (lower.includes("pro")) emoji = "⭐";

                const isHighlight = idx === 0;

                return (
                  <div
                    key={type}
                    className={`flex items-center gap-1.5 sm:gap-2.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-[13px] sm:rounded-[16px] shrink-0 whitespace-nowrap transition-transform hover:-translate-y-0.5 ${
                      isHighlight ? "studio-accent-card" : "studio-bento-card"
                    }`}
                  >
                    <span className="text-xs sm:text-base">{emoji}</span>
                    <div className="text-left flex items-baseline gap-1 sm:gap-1.5">
                      <span className="text-xs sm:text-base font-extrabold leading-none">
                        {count}
                      </span>
                      <span
                        className={`text-[10px] sm:text-[11px] font-semibold ${
                          isHighlight ? "opacity-90" : "text-muted-foreground"
                        }`}
                      >
                        {type}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </AnimatedSection>
        )}

        {loading && (
          <div className="space-y-6" aria-busy="true">
            <div className="flex flex-wrap items-center gap-2.5">
              {Array.from({ length: 3 }).map((_, idx) => (
                <Skeleton key={idx} className="h-10 w-32 rounded-[16px]" />
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className={`studio-bento-card p-3.5 flex flex-col gap-3.5 ${
                    i > 0 ? "hidden sm:flex" : ""
                  }`}
                >
                  <Skeleton className="h-40 sm:h-44 w-full rounded-[18px]" />
                  <div className="px-1.5 pb-1 space-y-2">
                    <Skeleton className="h-4 w-4/5 rounded-md" />
                    <Skeleton className="h-3 w-1/2 rounded-md" />
                    <div className="pt-3 mt-2 border-t border-border flex items-center justify-between">
                      <Skeleton className="h-3 w-20 rounded-md" />
                      <Skeleton className="h-5 w-16 rounded-full" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {error && !loading && (
          <div className="studio-bento-card flex flex-col items-center justify-center gap-3 py-12 text-center p-6">
            <p className="text-sm text-muted-foreground">
              Daftar prestasi lengkap tersedia di halaman Achievements atau LinkedIn.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <Link to="/achievements" className="studio-btn-obsidian px-5 py-2.5 text-xs">
                <span>Halaman Achievements</span>
                <ArrowRight size={13} />
              </Link>
              <Link to="/bio" className="studio-btn-secondary px-5 py-2.5 text-xs">
                <span>Official Link Hub</span>
              </Link>
            </div>
          </div>
        )}

        {!loading && !error && achievements.length > 0 && (
          <AnimatedSection delay={0.08}>
            <div className="space-y-4 sm:space-y-6">
              <div
                className="relative group/achv"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
              >
                <div ref={emblaRef} className="overflow-hidden py-1">
                  <div className="flex -ml-3 sm:-ml-5 items-stretch">
                    {achievements.map((item, i) => {
                      const isAward = item.type?.toLowerCase() === "award";
                      const isLoaded =
                        Math.abs(activeIndex - i) <= 2 ||
                        (activeIndex <= 1 && i >= achievements.length - 2) ||
                        (activeIndex >= achievements.length - 2 && i <= 1);

                      return (
                        <div
                          key={item.id}
                          onClick={() => emblaApi?.scrollTo(i)}
                          className="flex-[0_0_100%] sm:flex-[0_0_50%] lg:flex-[0_0_33.3333%] min-w-0 pl-3 sm:pl-5 cursor-pointer flex"
                        >
                          <div className="w-full mx-auto group studio-bento-card studio-bento-card-hover p-3.5 sm:p-3.5 flex flex-col h-full">
                            {/* Image Frame */}
                            <div className="relative h-40 sm:h-44 rounded-[14px] sm:rounded-[18px] overflow-hidden bg-secondary border border-border flex items-center justify-center shrink-0">
                              {item.images && item.images.length > 0 && isLoaded ? (
                                <img
                                  src={item.images[0]}
                                  alt={item.title}
                                  decoding="async"
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                  loading="lazy"
                                />
                              ) : (
                                <Award size={36} className="text-muted-foreground/40" />
                              )}

                              <div className="absolute top-2 right-2 sm:top-2.5 sm:right-2.5 z-20">
                                <span
                                  className={`inline-flex items-center gap-1 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[9px] sm:text-[9.5px] uppercase tracking-wider font-extrabold shadow-xs ${
                                    isAward
                                      ? "studio-btn-accent"
                                      : "bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)]"
                                  }`}
                                >
                                  {isAward ? <Trophy size={9} /> : <Medal size={9} />}
                                  <span>{item.type}</span>
                                </span>
                              </div>

                              <div className="absolute bottom-2 left-2 sm:bottom-2.5 sm:left-2.5 z-20">
                                <span className="inline-flex items-center px-2 sm:px-2.5 py-0.5 rounded-full text-[9.5px] sm:text-[10px] font-bold bg-card/90 text-foreground backdrop-blur-md border border-border">
                                  {item.category}
                                </span>
                              </div>
                            </div>

                            {/* Content */}
                            <div className="pt-3 sm:pt-4 px-1 pb-0.5 sm:pb-1 flex flex-col flex-grow text-left">
                              <h3 className="font-heading font-extrabold text-[13.5px] sm:text-[15px] text-foreground line-clamp-2 leading-snug m-0">
                                {item.title}
                              </h3>
                              <p className="text-[11px] sm:text-xs text-muted-foreground mt-1 font-medium m-0">
                                {item.issuer}
                              </p>

                              <div className="flex-1" />

                              <div className="flex items-center justify-between mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-border">
                                <span className="text-[10.5px] sm:text-[11px] font-mono text-muted-foreground font-semibold">
                                  {item.issueDate}
                                </span>
                                {item.credentialUrl && item.credentialUrl !== "#" && (
                                  <a
                                    href={item.credentialUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-[10.5px] font-bold studio-badge-accent transition-transform hover:-translate-y-0.5"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <span>Verify</span>
                                    <ExternalLink size={9.5} />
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

                {/* Desktop / Tablet Prev / Next */}
                <button
                  type="button"
                  onClick={() => emblaApi?.scrollPrev()}
                  className="hidden sm:flex absolute sm:-left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-card border border-border shadow-md text-foreground items-center justify-center hover:bg-[var(--p-obsidian)] hover:text-[var(--p-obsidian-on)] transition-all cursor-pointer"
                  aria-label="Previous achievement"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => emblaApi?.scrollNext()}
                  className="hidden sm:flex absolute sm:-right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-card border border-border shadow-md text-foreground items-center justify-center hover:bg-[var(--p-obsidian)] hover:text-[var(--p-obsidian-on)] transition-all cursor-pointer"
                  aria-label="Next achievement"
                >
                  <ChevronRight size={18} />
                </button>
              </div>

              <div className="flex flex-row items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => emblaApi?.scrollPrev()}
                    className="sm:hidden w-7 h-7 rounded-full bg-card border border-border flex items-center justify-center text-foreground cursor-pointer shrink-0"
                    aria-label="Previous achievement"
                  >
                    <ChevronLeft size={13} />
                  </button>
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-[140px] sm:max-w-none">
                    {achievements.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => scrollTo(i)}
                        className={`carousel-dot shrink-0 ${activeIndex === i ? "active" : ""}`}
                        aria-label={`Go to achievement ${i + 1}`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => emblaApi?.scrollNext()}
                    className="sm:hidden w-7 h-7 rounded-full bg-card border border-border flex items-center justify-center text-foreground cursor-pointer shrink-0"
                    aria-label="Next achievement"
                  >
                    <ChevronRight size={13} />
                  </button>
                </div>

                <Link
                  to="/achievements"
                  className="studio-btn-obsidian px-3.5 sm:px-6 py-2 sm:py-2.5 text-[11px] sm:text-xs shrink-0"
                >
                  <span>{t("View All Achievements") || "View All"}</span>
                  <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          </AnimatedSection>
        )}
      </div>
    </section>
  );
};

export default HomeAchievements;
