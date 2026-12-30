import { useState, useEffect, useCallback, useRef } from "react";
import {
  Trophy,
  FolderKanban,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Star,
  Award,
  Layers,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import useEmblaCarousel from "embla-carousel-react";
import { getProjects, getAchievements } from "@/lib/supabase";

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
  const { i18n } = useTranslation();
  const isID = i18n.language?.startsWith("id");
  const [slides, setSlides] = useState<HeroSlideItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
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

  if (loading) {
    return (
      <div className="w-full studio-bento-card p-5 sm:p-6 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-40 rounded-full" />
          <Skeleton className="h-8 w-20 rounded-full" />
        </div>
        <Skeleton className="w-full h-[220px] sm:h-[280px] rounded-[22px]" />
        <Skeleton className="w-full h-24 rounded-[20px]" />
      </div>
    );
  }

  if (slides.length === 0) return null;

  return (
    <div
      className="w-full studio-bento-card p-4 sm:p-6 flex flex-col justify-between gap-4 group/heroBanner"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Finexy-Style Bento Card Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-9 h-9 rounded-full bg-secondary border border-border flex items-center justify-center text-foreground shrink-0">
            <Layers size={15} />
          </span>
          <div className="min-w-0 text-left">
            <h2 className="font-heading text-sm sm:text-base font-extrabold text-foreground leading-tight truncate m-0">
              {isID ? "Sorotan Karya & Prestasi" : "Featured Works & Honors"}
            </h2>
            <p className="text-[11px] text-muted-foreground truncate m-0">
              {isID ? "Proyek unggulan & pencapaian terverifikasi" : "Curated flagship projects & awards"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-mono font-bold bg-secondary border border-border text-muted-foreground">
            {String(activeIndex + 1).padStart(2, "0")}/{String(slides.length).padStart(2, "0")}
          </span>
          <button
            type="button"
            onClick={() => emblaApi?.scrollPrev()}
            className="w-8 h-8 rounded-full bg-secondary hover:bg-[var(--p-obsidian)] text-foreground hover:text-[var(--p-obsidian-on)] border border-border flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Previous slide"
          >
            <ChevronLeft size={15} />
          </button>
          <button
            type="button"
            onClick={() => emblaApi?.scrollNext()}
            className="w-8 h-8 rounded-full bg-secondary hover:bg-[var(--p-obsidian)] text-foreground hover:text-[var(--p-obsidian-on)] border border-border flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Next slide"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>

      {/* Embla Viewport */}
      <div ref={emblaRef} className="overflow-hidden rounded-[22px] flex-1">
        <div className="flex h-full">
          {slides.map((slide, i) => {
            const isProject = slide.type === "project";
            const isLoaded =
              activeIndex === i ||
              Math.abs(activeIndex - i) <= 1 ||
              (activeIndex === 0 && i === slides.length - 1) ||
              (activeIndex === slides.length - 1 && i === 0);

            return (
              <div key={slide.id} className="flex-[0_0_100%] min-w-0 flex flex-col gap-3">
                {/* Clean Rounded Image Frame */}
                <div className="relative h-[200px] sm:h-[248px] lg:h-[268px] w-full rounded-[22px] overflow-hidden bg-secondary border border-border">
                  {slide.image && isLoaded ? (
                    <img
                      src={slide.image}
                      alt={slide.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover/heroBanner:scale-[1.02]"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground">
                      {isProject ? <FolderKanban size={44} /> : <Trophy size={44} />}
                    </div>
                  )}

                  {/* Top Floating Pill Badge */}
                  <div className="absolute top-3 left-3 z-10">
                    <span
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider shadow-sm"
                      style={{
                        background: "var(--p-accent-gradient)",
                        color: "var(--p-accent-on)",
                      }}
                    >
                      {isProject ? (
                        <Star size={10} fill="currentColor" strokeWidth={0} />
                      ) : (
                        <Award size={11} />
                      )}
                      <span>{slide.badge}</span>
                    </span>
                  </div>
                </div>

                {/* Nested Editorial Sub-Card Caption */}
                <div className="studio-subcard p-3.5 sm:p-4 text-left flex flex-col justify-between gap-2.5 flex-1">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap gap-1.5">
                      {slide.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-0.5 text-[10px] font-bold font-mono rounded-full bg-card text-muted-foreground border border-border"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <h3 className="font-heading text-base sm:text-lg font-extrabold text-foreground line-clamp-1 leading-snug m-0">
                      {slide.title}
                    </h3>
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed m-0">
                      {slide.subtitle}
                    </p>
                  </div>

                  <div className="pt-1 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-muted-foreground">
                      {isProject
                        ? isID
                          ? "Studi Kasus Portofolio"
                          : "Portfolio Case Study"
                        : isID
                          ? "Kredensial Resmi"
                          : "Verified Credential"}
                    </span>

                    {slide.link && slide.isExternalLink ? (
                      <a
                        href={slide.link}
                        target="_blank"
                        rel="noreferrer"
                        className="studio-btn-obsidian px-3.5 py-1.5 text-[11px]"
                      >
                        <span>Verify</span>
                        <ExternalLink size={12} />
                      </a>
                    ) : (
                      <Link
                        to={slide.link || "/projects"}
                        className="studio-btn-obsidian px-3.5 py-1.5 text-[11px]"
                      >
                        <span>Explore {isProject ? "Project" : "Award"}</span>
                        <ArrowRight size={12} />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dots Indicator */}
      <div className="flex items-center justify-center gap-1.5 pt-0.5">
        {slides.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => scrollTo(i)}
            className={`carousel-dot ${activeIndex === i ? "active" : ""}`}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
};
