import { useState, useMemo, useEffect, type Dispatch, type SetStateAction } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import AnimatedSection from "@/components/common/AnimatedSection";
import SectionHeader from "@/components/common/SectionHeader";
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
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import { SplitDeckSkeleton } from "@/components/skeletons/PageSkeletons";
import { motion, AnimatePresence } from "framer-motion";
import { getAchievements, type Achievement as DBAchievement } from "@/lib/supabase";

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

export default function Achievements() {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [activeItem, setActiveItem] = useState<Achievement | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [fullScreenImage, setFullScreenImage] = useState<string | null>(null);
  const [achievementsData, setAchievementsData] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<string>("All");

  useEffect(() => {
    getAchievements()
      .then((data) => {
        const mapped = data.map(adaptAchievement);
        setAchievementsData(mapped);
        if (mapped.length > 0) {
          setActiveItem(mapped[0]);
        }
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
    if (filteredData.length > 0) {
      setActiveItem((prev) => {
        const matches = prev ? filteredData.find((item) => item.id === prev.id) : undefined;
        if (matches) return prev;
        setCurrentImageIndex(0);
        return filteredData[0];
      });
    } else {
      setActiveItem(null);
    }
  }, [filteredData]);

  return (
    <section className="pt-24 sm:pt-28 pb-16 sm:pb-24 bg-background relative z-10 min-h-screen text-left">
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
        <SectionHeader
          icon={<Award size={22} />}
          title={t("Achievements Title Part2") || "Achievements"}
          subtitle={t("Achievements Subtitle")}
          mascotSrc="/Coura.webp"
          mascotAlt="Coura mascot"
          className="mb-8"
        />

        {/* Finexy KPI Summary Bento Pills */}
        {!loading && !error && achievementsData.length > 0 && (
          <AnimatedSection delay={0.03}>
            <div className="flex overflow-x-auto no-scrollbar scroll-smooth items-center gap-2.5 sm:gap-3.5 mb-7 py-1 flex-nowrap sm:flex-wrap">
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
                    className={`flex items-center gap-2.5 px-4 py-2.5 rounded-[20px] shrink-0 whitespace-nowrap ${
                      isHighlight ? "studio-accent-card" : "studio-bento-card"
                    }`}
                  >
                    <span className="text-base">{emoji}</span>
                    <div className="text-left flex items-baseline gap-1.5">
                      <span className="text-base font-extrabold leading-none">
                        {count}
                      </span>
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider font-mono ${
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

        {/* Studio Capsule Search & Filter Row */}
        <AnimatedSection delay={0.05}>
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 mb-4">
            <div className="relative flex-1 group">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors"
                size={16}
              />
              <input
                type="text"
                placeholder="Search credentials directory..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-11 pr-4 py-2 bg-card border border-border rounded-full outline-none focus:border-foreground text-xs font-medium h-11 transition-all shadow-2xs"
              />
            </div>

            <div className="relative flex overflow-x-auto no-scrollbar scroll-smooth items-center gap-1 p-1.5 rounded-full bg-card border border-border shadow-2xs flex-nowrap sm:flex-wrap shrink-0">
              {types.map((type) => {
                const active = selectedType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setSelectedType(type)}
                    className={`relative flex items-center gap-1.5 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full text-[11px] sm:text-xs font-bold transition-colors duration-200 shrink-0 whitespace-nowrap cursor-pointer ${
                      active
                        ? "text-[var(--p-obsidian-on)]"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {active && (
                      <motion.div
                        layoutId="achievementTypePill"
                        className="absolute inset-0 rounded-full bg-[var(--p-obsidian)] shadow-xs z-0"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-1">
                      {type.toLowerCase() === "award" ? <Trophy size={12} /> : <Medal size={12} />}
                      <span>{type.toUpperCase()}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mb-6 text-xs text-muted-foreground font-mono font-bold flex items-center gap-2 px-1">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: "var(--p-accent)" }}
            />
            <span>
              Showing {filteredData.length} {t("achievements") || "achievements"}
            </span>
          </div>
        </AnimatedSection>

        {loading && <SplitDeckSkeleton rows={5} />}

        {error && !loading && (
          <div className="studio-bento-card flex flex-col items-center justify-center gap-3 py-12 text-center p-6 max-w-xl mx-auto">
            <p className="text-sm text-muted-foreground">
              Sertifikasi dan penghargaan juga tercantum di profil LinkedIn &amp; Official Link Hub.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <a
                href="https://www.linkedin.com/in/rakha05"
                target="_blank"
                rel="noopener noreferrer"
                className="studio-btn-obsidian px-5 py-2.5 text-xs"
              >
                <span>LinkedIn Profil</span>
                <ExternalLink size={13} />
              </a>
              <Link to="/bio" className="studio-btn-secondary px-5 py-2.5 text-xs">
                <span>Official Link Hub</span>
              </Link>
            </div>
          </div>
        )}

        {/* Executive Studio Split-View */}
        {!loading && !error && filteredData.length > 0 && (
          <div className="grid lg:grid-cols-12 gap-6 max-w-6xl mx-auto items-stretch">
            {/* LEFT COLUMN: CREDENTIAL LIST */}
            <div className="lg:col-span-5 flex flex-col gap-3.5 max-h-[760px] overflow-y-auto pr-1">
              {filteredData.map((item, index) => {
                const isActive = activeItem?.id === item.id;
                const isAward = item.type?.toLowerCase() === "award";

                return (
                  <AnimatedSection key={item.id} delay={0.03 * (index % 6)}>
                    <div
                      onClick={() => {
                        if (activeItem?.id === item.id) {
                          setActiveItem(null);
                        } else {
                          setActiveItem(item);
                          setCurrentImageIndex(0);
                        }
                      }}
                      className={`group relative flex flex-col studio-bento-card p-3.5 cursor-pointer transition-all ${
                        isActive
                          ? "ring-2 ring-[var(--p-obsidian)] shadow-md"
                          : "studio-bento-card-hover"
                      }`}
                    >
                      <div className="relative h-36 rounded-[18px] overflow-hidden bg-secondary border border-border flex items-center justify-center">
                        {item.images && item.images.length > 0 ? (
                          <img
                            src={item.images[0]}
                            alt={item.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            loading="lazy"
                          />
                        ) : (
                          <Award size={38} className="text-muted-foreground/35" />
                        )}

                        <div className="absolute top-2.5 right-2.5 z-20">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9.5px] uppercase tracking-wider font-extrabold shadow-xs ${
                              isAward
                                ? "studio-btn-accent"
                                : "bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)]"
                            }`}
                          >
                            {isAward ? <Trophy size={9} /> : <Medal size={9} />}
                            <span>{item.type}</span>
                          </span>
                        </div>

                        <div className="absolute bottom-2.5 left-2.5 z-20">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[9.5px] font-bold bg-card/90 text-foreground backdrop-blur-md border border-border">
                            {item.category}
                          </span>
                        </div>
                      </div>

                      <div className="pt-3.5 px-1 flex flex-col flex-grow text-left">
                        <h4 className="font-heading font-extrabold text-sm text-foreground line-clamp-2 leading-snug m-0">
                          {item.title}
                        </h4>
                        <p className="text-xs text-muted-foreground mt-1 font-medium truncate m-0">
                          {item.issuer}
                        </p>

                        <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-border text-[11px]">
                          <span className="font-mono text-muted-foreground font-semibold">
                            {item.issueDate}
                          </span>
                          {item.credentialUrl && item.credentialUrl !== "#" ? (
                            <a
                              href={item.credentialUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="font-bold inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full studio-badge-accent"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <span>Verify</span>
                              <ArrowRight size={10} />
                            </a>
                          ) : (
                            <span className="font-bold text-muted-foreground uppercase text-[10px]">
                              {item.type}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Mobile Inline Credential Inspector */}
                      <AnimatePresence initial={false}>
                        {isActive && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25, ease: "easeInOut" }}
                            className="lg:hidden w-full overflow-hidden border-t border-border mt-3.5 pt-3.5"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <CredentialInspector
                              item={item}
                              t={t}
                              currentIdx={currentImageIndex}
                              setCurrentIdx={setCurrentImageIndex}
                              setFullScreenImage={setFullScreenImage}
                            />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </AnimatedSection>
                );
              })}
            </div>

            {/* RIGHT COLUMN: CREDENTIAL INSPECTOR BENTO CARD */}
            <div className="hidden lg:block lg:col-span-7 h-full">
              <div className="sticky top-24 h-full studio-bento-card p-6 sm:p-7 flex flex-col min-h-[600px]">
                <AnimatePresence mode="wait">
                  {activeItem && (
                    <motion.div
                      key={activeItem.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.22 }}
                      className="flex-1 flex flex-col justify-between h-full"
                    >
                      <CredentialInspector
                        item={activeItem}
                        t={t}
                        currentIdx={currentImageIndex}
                        setCurrentIdx={setCurrentImageIndex}
                        setFullScreenImage={setFullScreenImage}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        )}

        {!loading && !error && filteredData.length === 0 && (
          <AnimatedSection delay={0.08}>
            <div className="studio-bento-card text-center py-20 text-muted-foreground max-w-lg mx-auto">
              <p className="text-sm font-semibold m-0">
                {t("No results found") || "No achievements found matching query."}
              </p>
            </div>
          </AnimatedSection>
        )}
      </div>

      {/* Full Screen Image Modal */}
      {createPortal(
        <AnimatePresence>
          {fullScreenImage && (
            <div
              className="fixed inset-0 z-[200] flex items-center justify-center p-3 sm:p-5"
              onClick={() => setFullScreenImage(null)}
            >
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/85 backdrop-blur-md"
              />
              <motion.img
                initial={{ scale: 0.92, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.92, opacity: 0 }}
                src={fullScreenImage}
                alt="Fullscreen credential"
                className="relative z-10 max-w-[92vw] md:max-w-3xl max-h-[78vh] object-contain cursor-zoom-out rounded-[22px] shadow-2xl border border-white/15"
                onClick={(e) => {
                  e.stopPropagation();
                  setFullScreenImage(null);
                }}
              />
              <button
                type="button"
                className="absolute top-4 right-4 z-[210] w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  setFullScreenImage(null);
                }}
                aria-label="Close fullscreen preview"
              >
                <X size={20} />
              </button>
            </div>
          )}
        </AnimatePresence>,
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
}: {
  item: Achievement;
  t: (key: string) => string;
  currentIdx: number;
  setCurrentIdx: Dispatch<SetStateAction<number>>;
  setFullScreenImage: Dispatch<SetStateAction<string | null>>;
}) => {
  return (
    <div className="flex flex-col h-full justify-between relative z-10 space-y-5">
      <div className="flex justify-between items-center pb-3.5 border-b border-border gap-2 flex-wrap">
        <span className="text-xs font-extrabold text-foreground">
          Credential Preview
        </span>
        <span className="inline-flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 px-3 py-1 rounded-full text-[11px] font-bold">
          <CheckCircle2 size={12} />
          <span>Verified Record</span>
        </span>
      </div>

      <div className="flex flex-col gap-5 flex-grow">
        <div className="w-full studio-subcard p-3 relative group min-h-[200px] flex items-center justify-center">
          {item.images && item.images.length > 0 ? (
            <div className="relative w-full h-full flex flex-col items-center justify-center">
              <img
                src={item.images[currentIdx]}
                alt={item.title}
                className="max-w-full max-h-[300px] object-contain rounded-[14px] shadow-xs border border-border bg-white cursor-zoom-in hover:scale-[1.01] transition-transform"
                loading="lazy"
                onClick={(e) => {
                  e.stopPropagation();
                  setFullScreenImage(item.images[currentIdx]);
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
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3 text-left text-xs">
          <div className="sm:col-span-2 studio-subcard p-3.5">
            <span className="text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
              Credential Title
            </span>
            <span className="text-sm font-heading font-extrabold text-foreground leading-snug block">
              {item.title}
            </span>
          </div>

          <div className="studio-subcard p-3.5">
            <span className="text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
              Issuer
            </span>
            <span className="text-foreground font-bold block">{item.issuer}</span>
          </div>

          <div className="studio-subcard p-3.5">
            <span className="text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
              Issued Date
            </span>
            <span className="text-foreground font-bold block">{item.issueDate}</span>
          </div>

          {item.credentialId && (
            <div className="sm:col-span-2 studio-subcard p-3.5">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
                Credential ID
              </span>
              <span className="text-foreground font-mono font-semibold break-all text-xs">
                {item.credentialId}
              </span>
            </div>
          )}

          <div className="studio-subcard p-3.5">
            <span className="text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
              Type
            </span>
            <span className="text-foreground font-bold uppercase">{item.type}</span>
          </div>

          <div className="studio-subcard p-3.5">
            <span className="text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
              Category
            </span>
            <span className="text-foreground font-bold uppercase">{item.category}</span>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-border w-full shrink-0">
        {item.credentialUrl && item.credentialUrl !== "#" ? (
          <a
            href={item.credentialUrl}
            target="_blank"
            rel="noreferrer"
            className="studio-btn-obsidian w-full py-3 text-xs"
          >
            <QrCode size={14} />
            <span>{t("View Credential") || "View Credential"}</span>
          </a>
        ) : (
          <div className="w-full py-3 rounded-full bg-secondary border border-border text-center text-xs font-bold text-muted-foreground">
            {t("Credential URL Unavailable") || "Credential URL Unavailable"}
          </div>
        )}
      </div>
    </div>
  );
};
