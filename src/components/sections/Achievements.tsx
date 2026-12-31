import {
  useState,
  useMemo,
  useEffect,
  useCallback,
  type Dispatch,
  type SetStateAction,
} from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import SectionHeader from "@/components/common/SectionHeader";
import { CardPairConnector } from "@/components/common/ScrollSectionConnector";
import {
  Search,
  ExternalLink,
  QrCode,
  ChevronLeft,
  ChevronRight,
  Award,
  CheckCircle2,
  X,
  Trophy,
  Medal,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";
import { SplitDeckSkeleton } from "@/components/skeletons/PageSkeletons";
import { getAchievements, type Achievement as DBAchievement } from "@/lib/supabase";
import {
  useOptimizedImageUrl,
  prewarmOptimizedImages,
} from "@/lib/imageThumbnailCache";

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
  createdAt?: string;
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
    createdAt: a.created_at,
  };
}

/**
 * Lightweight thumbnail image using off-thread downsampled bitmap cache (140px max).
 */
function DirectoryThumb({ src, alt }: { src?: string; alt: string }) {
  const thumbUrl = useOptimizedImageUrl(src, 160);
  if (!thumbUrl) {
    return <Award size={18} className="text-muted-foreground/45" />;
  }
  return (
    <img
      src={thumbUrl}
      alt={alt}
      width={64}
      height={56}
      decoding="async"
      loading="lazy"
      className="w-full h-full object-cover"
    />
  );
}

/**
 * 100% GPU-Composited Mobile Credential Bottom-Sheet Drawer.
 * Zero sibling layout reflow, zero backdrop-blur GPU penalty, pure `translate3d` open & close at 60/120fps.
 */
function MobileCredentialSheet({
  item,
  t,
  currentIdx,
  setCurrentIdx,
  setFullScreenImage,
  onClose,
}: {
  item: Achievement | null;
  t: (key: string) => string;
  currentIdx: number;
  setCurrentIdx: Dispatch<SetStateAction<number>>;
  setFullScreenImage: Dispatch<SetStateAction<string | null>>;
  onClose: () => void;
}) {
  const [renderedItem, setRenderedItem] = useState<Achievement | null>(item);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (item) {
      setRenderedItem(item);
      let raf2 = 0;
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => setVisible(true));
      });
      return () => {
        cancelAnimationFrame(raf1);
        if (raf2) cancelAnimationFrame(raf2);
      };
    }

    setVisible(false);
    const timer = window.setTimeout(() => {
      setRenderedItem(null);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [item]);

  useEffect(() => {
    if (!renderedItem) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [renderedItem]);

  if (!renderedItem || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="lg:hidden fixed inset-0 z-[140] flex items-end justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={renderedItem.title}
    >
      {/* Lightweight GPU opacity dim backdrop (NO backdrop-blur so mobile GPUs never drop frames) */}
      <div
        onClick={onClose}
        style={{ willChange: "opacity" }}
        className={`absolute inset-0 bg-black/45 transition-opacity duration-200 ease-out ${
          visible ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Pure GPU translate3d Bottom-Sheet Card */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          willChange: "transform",
          transform: visible ? "translate3d(0, 0, 0)" : "translate3d(0, 104%, 0)",
          transition: "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
          paddingBottom: "max(1rem, env(safe-area-inset-bottom, 0px))",
        }}
        className="relative z-10 w-full max-w-lg rounded-t-[24px] bg-card border-t border-x border-border px-4 pt-2.5 shadow-2xl max-h-[88dvh] flex flex-col overflow-hidden"
      >
        {/* Drag Indicator Pill & Close Header */}
        <div className="w-10 h-1 rounded-full bg-zinc-300 mx-auto mb-2 shrink-0" />
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-border shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs font-extrabold text-foreground truncate">
              Credential Preview
            </span>
            <span className="inline-flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0">
              <CheckCircle2 size={10.5} />
              <span>Verified</span>
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail prestasi"
            className="w-8 h-8 rounded-full bg-secondary hover:bg-muted border border-border flex items-center justify-center text-foreground transition-colors cursor-pointer shrink-0"
          >
            <X size={15} />
          </button>
        </div>

        {/* Scrollable Sheet Body */}
        <div className="flex-1 min-h-0 overflow-y-auto py-3">
          <CredentialInspector
            item={renderedItem}
            t={t}
            currentIdx={currentIdx}
            setCurrentIdx={setCurrentIdx}
            setFullScreenImage={setFullScreenImage}
            hideHeader
            isMobile
          />
        </div>
      </div>
    </div>,
    document.body
  );
}

export default function Achievements() {
  const { t, i18n } = useTranslation();
  const isID = i18n.language?.startsWith("id");
  const [search, setSearch] = useState("");
  const [activeItem, setActiveItem] = useState<Achievement | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [fullScreenImage, setFullScreenImage] = useState<string | null>(null);
  const [achievementsData, setAchievementsData] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<string>("All");
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true
  );

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mql = window.matchMedia("(min-width: 1024px)");
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mql.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    getAchievements()
      .then((data) => {
        const mapped = data.map(adaptAchievement);
        setAchievementsData(mapped);
        if (mapped.length > 0 && (typeof window === "undefined" || window.innerWidth >= 1024)) {
          setActiveItem(mapped[0]);
        }
        // Pre-warm lightweight 680px previews for top Award items off-thread
        const topAwardImgs = mapped
          .filter((item) => item.type?.toLowerCase() === "award")
          .flatMap((item) => item.images.slice(0, 1))
          .slice(0, 6);
        prewarmOptimizedImages(topAwardImgs, 680);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const types = useMemo(() => {
    const allTypes = achievementsData.map((item) => item.type);
    const uniqueTypes = Array.from(new Set(allTypes));

    const typeOrder: Record<string, number> = {
      award: 1,
      professional: 2,
      profesional: 2,
      certification: 3,
      course: 4,
    };

    uniqueTypes.sort((a, b) => {
      const orderA = typeOrder[a.toLowerCase()] || 99;
      const orderB = typeOrder[b.toLowerCase()] || 99;
      if (orderA === orderB) return a.localeCompare(b);
      return orderA - orderB;
    });

    return ["All", ...uniqueTypes];
  }, [achievementsData]);

  const filteredData = useMemo(() => {
    return achievementsData
      .filter((item) => {
        const matchesSearch =
          item.title.toLowerCase().includes(search.toLowerCase()) ||
          item.issuer.toLowerCase().includes(search.toLowerCase());
        const matchesType = selectedType === "All" || item.type === selectedType;
        return matchesSearch && matchesType;
      })
      .sort((a, b) => {
        const customOrder: Record<string, number> = {
          award: 1,
          professional: 2,
          profesional: 2,
          certification: 3,
          course: 4,
        };

        const getOrder = (item: typeof a) => {
          const typeOrder = customOrder[item.type?.toLowerCase() || ""];
          if (typeOrder) return typeOrder;
          const catOrder = customOrder[item.category?.toLowerCase() || ""];
          if (catOrder) return catOrder;
          return 99;
        };

        const orderA = getOrder(a);
        const orderB = getOrder(b);
        if (orderA !== orderB) return orderA - orderB;

        const timeA = a.createdAt
          ? new Date(a.createdAt).getTime()
          : new Date(a.issueDate).getTime();
        const timeB = b.createdAt
          ? new Date(b.createdAt).getTime()
          : new Date(b.issueDate).getTime();
        return timeB - timeA;
      });
  }, [search, achievementsData, selectedType]);

  useEffect(() => {
    if (!isDesktop) return;
    if (filteredData.length > 0) {
      setActiveItem((prev) => {
        if (!prev) return filteredData[0];
        const matches = filteredData.find((item) => item.id === prev.id);
        if (matches) return prev;
        setCurrentImageIndex(0);
        return filteredData[0];
      });
    } else {
      setActiveItem(null);
    }
  }, [filteredData, isDesktop]);

  const handleSelectItem = useCallback(
    (item: Achievement) => {
      if (!isDesktop && activeItem?.id === item.id) {
        setActiveItem(null);
      } else {
        setCurrentImageIndex(0);
        setActiveItem(item);
      }
    },
    [isDesktop, activeItem?.id]
  );

  const handleCloseMobileSheet = useCallback(() => {
    setActiveItem(null);
  }, []);

  const activePosition = activeItem
    ? Math.max(0, filteredData.findIndex((x) => x.id === activeItem.id)) + 1
    : 0;

  return (
    <section className="studio-page-ambient pt-[84px] sm:pt-24 lg:pt-[104px] pb-8 sm:pb-16 relative z-10 min-h-screen text-left overflow-x-clip">
      <div className="container mx-auto px-3.5 sm:px-6 max-w-6xl relative z-10">
        <SectionHeader
          icon={<Award size={18} />}
          title={t("Achievements Title Part2") || "Achievements"}
          subtitle={t("Achievements Subtitle")}
          mascotSrc="/Coura.webp"
          mascotAlt="Coura mascot"
          className="mb-4 sm:mb-6"
        />

        {loading && (
          <div className="flex items-center gap-1.5 sm:gap-2.5 mb-3.5 sm:mb-5 overflow-hidden" aria-hidden="true">
            {Array.from({ length: 4 }).map((_, idx) => (
              <Skeleton key={idx} className="h-8 sm:h-9 w-24 sm:w-32 rounded-[13px] sm:rounded-[16px] shrink-0" />
            ))}
          </div>
        )}

        {/* Finexy KPI Summary Bento Pills (No heavy Framer Motion wrapper) */}
        {!loading && !error && achievementsData.length > 0 && (
          <div className="flex overflow-x-auto no-scrollbar items-center gap-1.5 sm:gap-2.5 mb-3.5 sm:mb-5 py-0.5 flex-nowrap sm:flex-wrap">
            {Array.from(
              achievementsData.reduce((map, item) => {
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
                  className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-[13px] sm:rounded-[16px] shrink-0 whitespace-nowrap ${
                    isHighlight ? "studio-accent-card" : "studio-bento-card"
                  }`}
                >
                  <span className="text-xs sm:text-sm">{emoji}</span>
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
        )}

        {/* Studio Capsule Search & Filter Row (Pure CSS pills — zero Framer layoutId FLIP lag) */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2 sm:gap-2.5 mb-4 sm:mb-5">
          <div className="relative flex-1 group">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors"
              size={14}
            />
            <input
              type="text"
              placeholder={isID ? "Cari sertifikasi atau penghargaan..." : "Search credentials directory..."}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3.5 py-1.5 sm:py-2 bg-card border border-border rounded-full outline-none focus:border-foreground text-xs font-medium h-9 sm:h-10 transition-colors shadow-2xs"
            />
          </div>

          <div className="relative flex overflow-x-auto no-scrollbar items-center gap-1 p-1 rounded-full bg-card border border-border shadow-2xs flex-nowrap sm:flex-wrap shrink-0">
            {types.map((type) => {
              const active = selectedType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedType(type)}
                  className={`flex items-center gap-1 sm:gap-1.5 px-3 py-1.5 rounded-full text-[11px] sm:text-[11.5px] font-semibold transition-colors duration-150 shrink-0 whitespace-nowrap cursor-pointer ${
                    active
                      ? "bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)] shadow-xs"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                  }`}
                >
                  {type.toLowerCase() === "award" ? <Trophy size={10.5} /> : <Medal size={10.5} />}
                  <span>{type}</span>
                </button>
              );
            })}
          </div>
        </div>

        {loading && <SplitDeckSkeleton rows={5} heightClass="lg:h-[580px]" />}

        {error && !loading && (
          <div className="studio-bento-card flex flex-col items-center justify-center gap-3 py-10 text-center p-6 max-w-xl mx-auto">
            <p className="text-xs sm:text-sm text-muted-foreground m-0">
              Sertifikasi dan penghargaan juga tercantum di profil LinkedIn &amp; Official Link Hub.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <a
                href="https://www.linkedin.com/in/rakha05"
                target="_blank"
                rel="noopener noreferrer"
                className="studio-btn-obsidian px-4 py-2 text-xs"
              >
                <span>LinkedIn Profil</span>
                <ExternalLink size={12} />
              </a>
              <Link to="/bio" className="studio-btn-secondary px-4 py-2 text-xs">
                <span>Official Link Hub</span>
              </Link>
            </div>
          </div>
        )}

        {/* Executive Studio Symmetrical 2-Column Split-View */}
        {!loading && !error && filteredData.length > 0 && (
          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-5 max-w-6xl w-full mx-auto items-stretch">
            {/* LEFT COLUMN: ENCLOSED CREDENTIALS DIRECTORY BENTO CARD */}
            <div className="lg:col-span-5 min-w-0 w-full mx-auto studio-bento-card p-3 sm:p-5 flex flex-col lg:h-[580px]">
              <div className="flex items-center justify-between gap-2 pb-2.5 sm:pb-3 mb-2.5 sm:mb-3 border-b border-border shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-[9px] sm:rounded-[10px] bg-secondary border border-border flex items-center justify-center shrink-0">
                    <Award size={12} style={{ color: "var(--p-accent)" }} />
                  </span>
                  <span className="font-heading text-xs sm:text-[13.5px] font-extrabold text-foreground truncate">
                    {isID ? "Direktori Kredensial" : "Credentials Directory"}
                  </span>
                </div>
                <span className="px-2 sm:px-2.5 py-0.5 rounded-full text-[10.5px] sm:text-[11px] font-semibold studio-badge-accent shrink-0">
                  {filteredData.length} {isID ? "Item" : "Records"}
                </span>
              </div>

              <div className="flex-1 min-h-0 lg:overflow-y-auto studio-bento-scroll lg:pr-1 space-y-2 sm:space-y-2.5">
                {filteredData.map((item) => {
                  const isActive = activeItem?.id === item.id;
                  const isAward = item.type?.toLowerCase() === "award";

                  return (
                    <div
                      key={item.id}
                      onClick={() => handleSelectItem(item)}
                      style={{ contain: "content" }}
                      className={`group relative p-2.5 sm:p-3 rounded-[14px] sm:rounded-[18px] border transition-colors duration-150 cursor-pointer flex items-center gap-2.5 sm:gap-3 ${
                        isActive
                          ? "bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)] border-transparent shadow-xs"
                          : "studio-subcard hover:border-foreground/20"
                      }`}
                    >
                      {/* Downsampled Lightweight Certificate Thumbnail */}
                      <div className="w-[52px] h-[44px] sm:w-16 sm:h-14 rounded-[9px] sm:rounded-[12px] overflow-hidden bg-card border border-border flex items-center justify-center shrink-0">
                        <DirectoryThumb
                          src={item.images && item.images.length > 0 ? item.images[0] : undefined}
                          alt={item.title}
                        />
                      </div>

                      {/* Compact Directory Metadata */}
                      <div className="min-w-0 flex-1 text-left space-y-0.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-full text-[9px] sm:text-[9.5px] font-semibold ${
                              isActive
                                ? "bg-white/15 text-current"
                                : isAward
                                  ? "studio-badge-accent"
                                  : "bg-card text-muted-foreground border border-border"
                            }`}
                          >
                            {isAward ? <Trophy size={8.5} /> : <Medal size={8.5} />}
                            <span>{item.type}</span>
                          </span>
                          <span
                            className={`text-[9.5px] sm:text-[10px] font-medium ${
                              isActive ? "opacity-75" : "text-muted-foreground"
                            }`}
                          >
                            {item.issueDate}
                          </span>
                        </div>

                        <h4 className="font-heading font-bold text-xs sm:text-[13px] leading-snug line-clamp-1 m-0">
                          {item.title}
                        </h4>
                        <p
                          className={`text-[10.5px] sm:text-[11px] font-medium truncate m-0 ${
                            isActive ? "opacity-80" : "text-muted-foreground"
                          }`}
                        >
                          {item.issuer}
                        </p>
                      </div>

                      <ChevronRight
                        size={14}
                        className={`shrink-0 transition-transform duration-150 ${
                          isActive ? "opacity-100" : "opacity-45 group-hover:opacity-100"
                        }`}
                      />
                    </div>
                  );
                })}
              </div>

              <div className="hidden lg:flex items-center justify-between pt-3 mt-2.5 border-t border-border text-[11px] text-muted-foreground shrink-0">
                <span>
                  {isID ? "Klik item untuk pratinjau sertifikat" : "Select an item to preview certificate"}
                </span>
                <span className="font-mono font-semibold text-foreground">
                  {String(activePosition).padStart(2, "0")} /{" "}
                  {String(filteredData.length).padStart(2, "0")}
                </span>
              </div>
            </div>

            {/* Card-to-Card Gutter Bridge on Desktop */}
            <CardPairConnector desktopSplitPct={41.67} hideMobileStem />

            {/* RIGHT COLUMN: IDENTICAL HEIGHT CREDENTIAL INSPECTOR BENTO CARD (Desktop Only) */}
            {isDesktop && (
              <div className="hidden lg:flex lg:col-span-7 min-w-0 studio-bento-card p-5 sm:p-6 flex-col lg:h-[580px]">
                {activeItem ? (
                  <div key={activeItem.id} className="flex flex-col h-full min-h-0">
                    <CredentialInspector
                      item={activeItem}
                      t={t}
                      currentIdx={currentImageIndex}
                      setCurrentIdx={setCurrentImageIndex}
                      setFullScreenImage={setFullScreenImage}
                    />
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6 text-muted-foreground">
                    <Award size={32} className="mb-2.5 opacity-40" />
                    <span className="font-heading font-bold text-sm text-foreground">
                      Select a Credential
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {!loading && !error && filteredData.length === 0 && (
          <div className="studio-bento-card text-center py-14 text-muted-foreground max-w-lg mx-auto">
            <p className="text-xs sm:text-sm font-semibold m-0">
              {t("No results found") || "No achievements found matching query."}
            </p>
          </div>
        )}
      </div>

      {/* 120fps GPU-Composited Mobile Credential Bottom-Sheet Drawer */}
      {!isDesktop && (
        <MobileCredentialSheet
          item={activeItem}
          t={t}
          currentIdx={currentImageIndex}
          setCurrentIdx={setCurrentImageIndex}
          setFullScreenImage={setFullScreenImage}
          onClose={handleCloseMobileSheet}
        />
      )}

      {/* Full Screen Image Modal (renders original full-resolution certificate) */}
      {typeof document !== "undefined" &&
        fullScreenImage &&
        createPortal(
          <div
            className="fixed inset-0 z-[200] flex items-center justify-center p-3 sm:p-5 bg-black/85"
            onClick={() => setFullScreenImage(null)}
          >
            <img
              src={fullScreenImage}
              alt="Fullscreen credential"
              decoding="async"
              className="relative z-10 max-w-[92vw] md:max-w-3xl max-h-[78vh] object-contain cursor-zoom-out rounded-[20px] shadow-2xl border border-white/15"
              onClick={(e) => {
                e.stopPropagation();
                setFullScreenImage(null);
              }}
            />
            <button
              type="button"
              className="absolute top-4 right-4 z-[210] w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                setFullScreenImage(null);
              }}
              aria-label="Close fullscreen preview"
            >
              <X size={18} />
            </button>
          </div>,
          document.body
        )}
    </section>
  );
}

const CredentialInspector = ({
  item,
  t,
  currentIdx,
  setCurrentIdx,
  setFullScreenImage,
  isMobile = false,
  hideHeader = false,
}: {
  item: Achievement;
  t: (key: string) => string;
  currentIdx: number;
  setCurrentIdx: Dispatch<SetStateAction<number>>;
  setFullScreenImage: Dispatch<SetStateAction<string | null>>;
  isMobile?: boolean;
  hideHeader?: boolean;
}) => {
  const safeIdx =
    item.images && item.images.length > 0
      ? Math.min(currentIdx, item.images.length - 1)
      : 0;
  const activeRawImg =
    item.images && item.images.length > 0 ? item.images[safeIdx] : undefined;
  const optimizedPreviewUrl = useOptimizedImageUrl(activeRawImg, 680);

  useEffect(() => {
    if (item.images && item.images.length > 1) {
      prewarmOptimizedImages(item.images.slice(1, 4), 680);
    }
  }, [item.id, item.images]);

  return (
    <div className={`flex flex-col relative z-10 ${isMobile ? "space-y-3" : "h-full min-h-0"}`}>
      {!hideHeader && (
        <div className="flex justify-between items-center pb-3 border-b border-border gap-2 flex-wrap shrink-0">
          <span className="text-xs sm:text-[13px] font-bold text-foreground">
            Credential Preview
          </span>
          <span className="inline-flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold">
            <CheckCircle2 size={11} />
            <span>Verified Record</span>
          </span>
        </div>
      )}

      <div
        className={
          isMobile
            ? "flex flex-col gap-3"
            : "flex-1 min-h-0 overflow-y-auto studio-bento-scroll pr-1 py-3.5 flex flex-col gap-3.5"
        }
      >
        <div className="w-full studio-subcard p-2.5 sm:p-3 relative h-[196px] sm:h-[218px] flex items-center justify-center shrink-0 overflow-hidden">
          {optimizedPreviewUrl && activeRawImg ? (
            <div className="relative w-full h-full flex flex-col items-center justify-center">
              <img
                src={optimizedPreviewUrl}
                alt={item.title}
                decoding="async"
                className="w-full h-full object-contain rounded-[10px] sm:rounded-[12px] shadow-2xs border border-border bg-white cursor-zoom-in"
                onClick={(e) => {
                  e.stopPropagation();
                  setFullScreenImage(activeRawImg);
                }}
              />

              {item.images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentIdx((prev: number) =>
                        prev === 0 ? item.images.length - 1 : prev - 1
                      );
                    }}
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-card border border-border text-foreground flex items-center justify-center shadow-sm hover:bg-[var(--p-obsidian)] hover:text-[var(--p-obsidian-on)] transition-colors cursor-pointer"
                  >
                    <ChevronLeft size={15} />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentIdx((prev: number) => (prev + 1) % item.images.length);
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-card border border-border text-foreground flex items-center justify-center shadow-sm hover:bg-[var(--p-obsidian)] hover:text-[var(--p-obsidian-on)] transition-colors cursor-pointer"
                  >
                    <ChevronRight size={15} />
                  </button>

                  <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-black/65 text-white font-mono text-[10px] font-bold">
                    {safeIdx + 1}/{item.images.length}
                  </span>
                </>
              )}
            </div>
          ) : (
            <div className="text-xs text-muted-foreground font-medium">
              No preview image attached
            </div>
          )}
        </div>

        {/* Structured Bento Metadata */}
        <div className="w-full grid grid-cols-2 gap-2 sm:gap-2.5 text-left text-xs">
          <div className="col-span-2 studio-subcard p-2.5 sm:p-3">
            <span className="text-[10px] sm:text-[10.5px] font-semibold text-muted-foreground block mb-0.5">
              Credential Title
            </span>
            <span className="text-xs sm:text-[13.5px] font-heading font-bold text-foreground leading-snug block">
              {item.title}
            </span>
          </div>

          <div className="studio-subcard p-2.5 sm:p-3 min-w-0">
            <span className="text-[10px] sm:text-[10.5px] font-semibold text-muted-foreground block mb-0.5">
              Issuer
            </span>
            <span className="text-foreground font-semibold block truncate text-[11.5px] sm:text-xs">
              {item.issuer}
            </span>
          </div>

          <div className="studio-subcard p-2.5 sm:p-3 min-w-0">
            <span className="text-[10px] sm:text-[10.5px] font-semibold text-muted-foreground block mb-0.5">
              Issued Date
            </span>
            <span className="text-foreground font-semibold block truncate text-[11.5px] sm:text-xs">
              {item.issueDate}
            </span>
          </div>

          {item.credentialId && (
            <div className="col-span-2 studio-subcard p-2.5 sm:p-3">
              <span className="text-[10px] sm:text-[10.5px] font-semibold text-muted-foreground block mb-0.5">
                Credential ID
              </span>
              <span className="text-foreground font-mono font-medium break-all text-[11px] sm:text-[11.5px]">
                {item.credentialId}
              </span>
            </div>
          )}

          <div className="studio-subcard p-2.5 sm:p-3 min-w-0">
            <span className="text-[10px] sm:text-[10.5px] font-semibold text-muted-foreground block mb-0.5">
              Type
            </span>
            <span className="text-foreground font-semibold block truncate text-[11.5px] sm:text-xs">
              {item.type}
            </span>
          </div>

          <div className="studio-subcard p-2.5 sm:p-3 min-w-0">
            <span className="text-[10px] sm:text-[10.5px] font-semibold text-muted-foreground block mb-0.5">
              Category
            </span>
            <span className="text-foreground font-semibold block truncate text-[11.5px] sm:text-xs">
              {item.category}
            </span>
          </div>
        </div>
      </div>

      {/* Pinned Footer CTA */}
      <div className="pt-3 border-t border-border w-full shrink-0">
        {item.credentialUrl && item.credentialUrl !== "#" ? (
          <a
            href={item.credentialUrl}
            target="_blank"
            rel="noreferrer"
            className="studio-btn-obsidian w-full py-2.5 text-xs"
          >
            <QrCode size={13} />
            <span>{t("View Credential") || "View Credential"}</span>
          </a>
        ) : (
          <div className="w-full py-2.5 rounded-full bg-secondary border border-border text-center text-xs font-semibold text-muted-foreground">
            {t("Credential URL Unavailable") || "Credential URL Unavailable"}
          </div>
        )}
      </div>
    </div>
  );
};
