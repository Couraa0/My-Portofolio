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
      <div
        className="w-full h-full studio-bento-card p-4 sm:p-6 flex flex-col justify-between gap-3.5"
        aria-busy="true"
      >
        <div className="flex items-center justify-between gap-2.5 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Skeleton className="w-8 h-8 sm:w-9 sm:h-9 rounded-full shrink-0" />
            <div className="space-y-1.5">
              <Skeleton className="h-3.5 w-36 sm:w-44 rounded-md" />
              <Skeleton className="h-2.5 w-44 sm:w-52 rounded-md" />
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <Skeleton className="h-5 w-11 rounded-full" />
            <Skeleton className="w-7 h-7 sm:w-8 sm:h-8 rounded-full" />
            <Skeleton className="w-7 h-7 sm:w-8 sm:h-8 rounded-full" />
          </div>
        </div>

        <Skeleton className="w-full flex-1 min-h-[185px] sm:min-h-[215px] rounded-[18px]" />

        <div className="studio-subcard p-3 sm:p-3.5 space-y-2 shrink-0">
          <div className="flex gap-1.5">
            <Skeleton className="h-4 w-14 rounded-full" />
            <Skeleton className="h-4 w-16 rounded-full" />
            <Skeleton className="h-4 w-12 rounded-full" />
          </div>
          <Skeleton className="h-4 w-3/4 rounded-md" />
          <Skeleton className="h-3 w-11/12 rounded-md" />
          <div className="pt-1 flex items-center justify-between">
            <Skeleton className="h-3 w-28 rounded-md" />
            <Skeleton className="h-7 w-24 rounded-full" />
          </div>
        </div>

        <div className="flex items-center justify-center gap-1.5 shrink-0">
          <Skeleton className="h-2 w-7 rounded-full" />
          <Skeleton className="h-2 w-2 rounded-full" />
          <Skeleton className="h-2 w-2 rounded-full" />
        </div>
      </div>
    );
  }

  if (slides.length === 0) {
    return (
      <div className="w-full h-full studio-bento-card p-5 sm:p-6 flex flex-col justify-between gap-4 text-left">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-full bg-secondary border border-border flex items-center justify-center text-foreground shrink-0">
            <Layers size={15} />
          </span>
          <div>
            <h2 className="font-heading text-sm sm:text-[15px] font-extrabold text-foreground leading-tight m-0">
              {isID ? "Sorotan Karya & Prestasi" : "Featured Works & Honors"}
            </h2>
            <p className="text-[11px] text-muted-foreground m-0">
              {isID ? "Eksplorasi portofolio lengkap" : "Explore full portfolio directory"}
            </p>
          </div>
        </div>
        <div className="flex-1 min-h-[190px] rounded-[20px] bg-secondary border border-border flex flex-col items-center justify-center gap-2 p-6 text-center">
          <FolderKanban size={36} className="text-muted-foreground/60" />
          <p className="text-xs text-muted-foreground max-w-xs m-0">
            {isID
              ? "Lihat daftar proyek pilihan dan sertifikasi resmi di halaman direktori."
              : "Browse curated flagship projects and verified credentials in the directory."}
          </p>
        </div>
        <div className="flex items-center justify-end gap-2">
          <Link to="/projects" className="studio-btn-obsidian px-4 py-2 text-xs">
            <span>{isID ? "Buka Projects" : "Open Projects"}</span>
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      className="w-full h-full studio-bento-card p-3.5 sm:p-6 flex flex-col justify-between gap-2.5 sm:gap-3.5 group/heroBanner"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Finexy-Style Bento Card Header */}
      <div className="flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <span className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-secondary border border-border flex items-center justify-center text-foreground shrink-0">
            <Layers size={13} />
          </span>
          <div className="min-w-0 text-left">
            <h2 className="font-heading text-xs sm:text-[15px] font-extrabold text-foreground leading-tight truncate m-0">
              {isID ? "Sorotan Karya & Prestasi" : "Featured Works & Honors"}
            </h2>
            <p className="text-[10.5px] sm:text-[11px] text-muted-foreground truncate m-0">
              {isID ? "Proyek unggulan & pencapaian terverifikasi" : "Curated flagship projects & awards"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <span className="px-2 py-0.5 rounded-full text-[10px] sm:text-[10.5px] font-mono font-bold bg-secondary border border-border text-muted-foreground">
            {String(activeIndex + 1).padStart(2, "0")}/{String(slides.length).padStart(2, "0")}
          </span>
          <button
            type="button"
            onClick={() => emblaApi?.scrollPrev()}
            className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-secondary hover:bg-[var(--p-obsidian)] text-foreground hover:text-[var(--p-obsidian-on)] border border-border flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Previous slide"
          >
            <ChevronLeft size={13} />
          </button>
          <button
            type="button"
            onClick={() => emblaApi?.scrollNext()}
            className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-secondary hover:bg-[var(--p-obsidian)] text-foreground hover:text-[var(--p-obsidian-on)] border border-border flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Next slide"
          >
            <ChevronRight size={13} />
          </button>
        </div>
      </div>

      {/* Embla Viewport — Flex-stretches cleanly to keep Left & Right Hero Cards 100% symmetrical */}
      <div ref={emblaRef} className="overflow-hidden rounded-[16px] sm:rounded-[20px] flex-1 flex flex-col min-h-0">
        <div className="flex flex-1 h-full">
          {slides.map((slide, i) => {
            const isProject = slide.type === "project";
            const isLoaded =
              activeIndex === i ||
              Math.abs(activeIndex - i) <= 1 ||
              (activeIndex === 0 && i === slides.length - 1) ||
              (activeIndex === slides.length - 1 && i === 0);

            return (
              <div key={slide.id} className="flex-[0_0_100%] min-w-0 flex flex-col gap-2 sm:gap-3 h-full">
                {/* Clean Rounded Image Frame */}
                <div className="relative flex-1 min-h-[158px] sm:min-h-[215px] w-full rounded-[14px] sm:rounded-[18px] overflow-hidden bg-secondary border border-border">
                  {slide.image && isLoaded ? (
                    <img
                      src={slide.image}
                      alt={slide.title}
                      decoding="async"
                      loading={i === 0 ? "eager" : "lazy"}
                      {...(i === 0 ? { fetchPriority: "high" as const } : {})}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 md:group-hover/heroBanner:scale-[1.02]"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground">
                      {isProject ? <FolderKanban size={36} /> : <Trophy size={36} />}
                    </div>
                  )}

                  {/* Top Floating Pill Badge */}
                  <div className="absolute top-2 left-2 sm:top-2.5 sm:left-2.5 z-10">
                    <span
                      className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[9.5px] sm:text-[10px] font-bold shadow-sm"
                      style={{
                        background: "var(--p-accent-gradient)",
                        color: "var(--p-accent-on)",
                      }}
                    >
                      {isProject ? (
                        <Star size={9} fill="currentColor" strokeWidth={0} />
                      ) : (
                        <Award size={10} />
                      )}
                      <span>{slide.badge}</span>
                    </span>
                  </div>
                </div>

                {/* Nested Editorial Sub-Card Caption */}
                <div className="studio-subcard p-2.5 sm:p-3.5 text-left flex flex-col justify-between gap-1.5 sm:gap-2 shrink-0">
                  <div className="space-y-1">
                    <div className="flex flex-wrap gap-1">
                      {slide.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 text-[9.5px] sm:text-[10px] font-semibold rounded-full bg-card text-muted-foreground border border-border"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <h3 className="font-heading text-[13.5px] sm:text-[15px] font-extrabold text-foreground line-clamp-1 leading-snug m-0">
                      {slide.title}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-muted-foreground line-clamp-1 leading-relaxed m-0">
                      {slide.subtitle}
                    </p>
                  </div>

                  <div className="pt-1 flex items-center justify-between gap-2">
                    <span className="text-[10px] sm:text-[11px] font-medium text-muted-foreground truncate">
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
                        className="studio-btn-obsidian px-2.5 sm:px-3 py-1 sm:py-1.5 text-[10.5px] sm:text-[11px] shrink-0"
                      >
                        <span>Verify</span>
                        <ExternalLink size={10.5} />
                      </a>
                    ) : (
                      <Link
                        to={slide.link || "/projects"}
                        className="studio-btn-obsidian px-2.5 sm:px-3 py-1 sm:py-1.5 text-[10.5px] sm:text-[11px] shrink-0"
                      >
                        <span>Explore</span>
                        <ArrowRight size={10.5} />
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
      <div className="flex items-center justify-center gap-1.5 shrink-0">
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
