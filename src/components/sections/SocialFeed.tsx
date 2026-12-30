import { useState, useEffect, useCallback } from "react";
import {
  Linkedin,
  Instagram,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Share2,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import useEmblaCarousel from "embla-carousel-react";
import AnimatedSection from "@/components/common/AnimatedSection";
import SectionHeader from "@/components/common/SectionHeader";
import { getSocialPosts } from "@/lib/supabase";

declare global {
  interface Window {
    instgrm?: {
      Embeds: {
        process: () => void;
      };
    };
  }
}

const linkedInPosts = [
  {
    id: "li1",
    label: "LinkedIn Update #1",
    embedId: "7412766318019637248",
    url: "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7412766318019637248?collapsed=1",
  },
  {
    id: "li2",
    label: "LinkedIn Update #2",
    embedId: "7412761993625034752",
    url: "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7412761993625034752?collapsed=1",
  },
  {
    id: "li3",
    label: "LinkedIn Update #3",
    embedId: "7454536085126180866",
    url: "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7454536085126180866?collapsed=1",
  },
  {
    id: "li4",
    label: "LinkedIn Update #4",
    embedId: "7493962462820593664",
    url: "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7493962462820593664?collapsed=1",
  },
  {
    id: "li5",
    label: "LinkedIn Update #5",
    embedId: "7493968287555522561",
    url: "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7493968287555522561?collapsed=1",
  },
];

const buildIgEmbedHtml = (permalink: string) =>
  `<blockquote class="instagram-media" data-instgrm-permalink="${permalink}?utm_source=ig_embed&amp;utm_campaign=loading" data-instgrm-version="14" style="background:#FFF; border:0; border-radius:12px; box-shadow:none; margin:1px; max-width:540px; min-width:260px; padding:0; width:100%;"><div style="padding:16px; text-align:center;"><a href="${permalink}?utm_source=ig_embed&amp;utm_campaign=loading" target="_blank" style="text-decoration:none; color:#71717a; font-family:Inter,sans-serif; font-size:13px;">Loading Instagram Post...</a></div></blockquote>`;

const instagramPosts = [
  {
    id: "ig1",
    label: "Instagram Post #1",
    permalink: "https://www.instagram.com/p/Dasn4-8z_Gr/",
    embedHtml: buildIgEmbedHtml("https://www.instagram.com/p/Dasn4-8z_Gr/"),
  },
  {
    id: "ig2",
    label: "Instagram Post #2",
    permalink: "https://www.instagram.com/p/DBl83zez2FI/",
    embedHtml: buildIgEmbedHtml("https://www.instagram.com/p/DBl83zez2FI/"),
  },
  {
    id: "ig3",
    label: "Instagram Post #3",
    permalink: "https://www.instagram.com/p/DY9_YuvyGcj/",
    embedHtml: buildIgEmbedHtml("https://www.instagram.com/p/DY9_YuvyGcj/"),
  },
  {
    id: "ig4",
    label: "Instagram Post #4",
    permalink: "https://www.instagram.com/p/DcBA0fxEgGG/",
    embedHtml: buildIgEmbedHtml("https://www.instagram.com/p/DcBA0fxEgGG/"),
  },
  {
    id: "ig5",
    label: "Instagram Post #5",
    permalink: "https://www.instagram.com/p/DcAuzqDGCtM/",
    embedHtml: buildIgEmbedHtml("https://www.instagram.com/p/DcAuzqDGCtM/"),
  },
];

export default function SocialFeed() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<"linkedin" | "instagram">("linkedin");
  const [dynamicLinkedIn, setDynamicLinkedIn] = useState(linkedInPosts);
  const [dynamicInstagram, setDynamicInstagram] = useState(instagramPosts);
  const [loadingStates, setLoadingStates] = useState<Record<string, boolean>>({});
  const [igScriptBlocked, setIgScriptBlocked] = useState(false);

  useEffect(() => {
    getSocialPosts()
      .then((posts) => {
        if (posts.length === 0) return;
        const li = posts
          .filter((p) => p.platform === "linkedin")
          .map((post) => ({
            id: post.id!,
            label: post.label,
            embedId: post.embed_url.match(/ugcPost:(\d+)/)?.[1] || post.id!,
            url: post.embed_url,
          }));
        const ig = posts
          .filter((p) => p.platform === "instagram")
          .map((post) => ({
            id: post.id!,
            label: post.label,
            permalink: post.embed_url,
            embedHtml: buildIgEmbedHtml(post.embed_url),
          }));
        if (li.length > 0) setDynamicLinkedIn(li);
        if (ig.length > 0) setDynamicInstagram(ig);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoadingStates(
      dynamicLinkedIn.reduce((acc, p) => ({ ...acc, [p.id]: true }), {})
    );
  }, [dynamicLinkedIn]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!window.instgrm) {
        setIgScriptBlocked(true);
      }
    }, 3500);
    return () => clearTimeout(timer);
  }, []);

  const [liActiveIndex, setLiActiveIndex] = useState(1);
  const [liEmblaRef, liEmblaApi] = useEmblaCarousel({
    loop: true,
    align: "center",
    containScroll: false,
    startIndex: 1,
  });

  const [igActiveIndex, setIgActiveIndex] = useState(1);
  const [igEmblaRef, igEmblaApi] = useEmblaCarousel({
    loop: true,
    align: "center",
    containScroll: false,
    startIndex: 1,
  });

  const handleIframeLoad = (id: string) => {
    setLoadingStates((prev) => ({ ...prev, [id]: false }));
  };

  const onLiSelect = useCallback(() => {
    if (!liEmblaApi) return;
    setLiActiveIndex(liEmblaApi.selectedScrollSnap());
  }, [liEmblaApi]);

  useEffect(() => {
    if (!liEmblaApi) return;
    onLiSelect();
    liEmblaApi.on("select", onLiSelect);
    return () => {
      liEmblaApi.off("select", onLiSelect);
    };
  }, [liEmblaApi, onLiSelect]);

  const onIgSelect = useCallback(() => {
    if (!igEmblaApi) return;
    setIgActiveIndex(igEmblaApi.selectedScrollSnap());
  }, [igEmblaApi]);

  useEffect(() => {
    if (!igEmblaApi) return;
    onIgSelect();
    igEmblaApi.on("select", onIgSelect);
    return () => {
      igEmblaApi.off("select", onIgSelect);
    };
  }, [igEmblaApi, onIgSelect]);

  useEffect(() => {
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      if (
        event.reason &&
        (event.reason.message?.includes("getInstalledRelatedApps") ||
          event.reason.toString().includes("getInstalledRelatedApps") ||
          event.reason.name === "InvalidStateError")
      ) {
        event.preventDefault();
      }
    };

    const handleError = (event: ErrorEvent) => {
      if (
        event.message?.includes("getInstalledRelatedApps") ||
        event.error?.message?.includes("getInstalledRelatedApps")
      ) {
        event.preventDefault();
      }
    };

    window.addEventListener("unhandledrejection", handleUnhandledRejection);
    window.addEventListener("error", handleError);

    return () => {
      window.removeEventListener("unhandledrejection", handleUnhandledRejection);
      window.removeEventListener("error", handleError);
    };
  }, []);

  useEffect(() => {
    const loadIGScript = () => {
      const processIG = () => {
        if (window.instgrm) {
          window.instgrm.Embeds.process();
        }
      };

      if (!window.instgrm) {
        const existingScript = document.querySelector(
          'script[src*="instagram.com/embed.js"]'
        );
        if (!existingScript) {
          const script = document.createElement("script");
          script.async = true;
          script.src = "https://www.instagram.com/embed.js";
          document.body.appendChild(script);
          script.onload = () => {
            setTimeout(processIG, 100);
          };
        } else {
          const checkExist = setInterval(() => {
            if (window.instgrm) {
              processIG();
              clearInterval(checkExist);
            }
          }, 100);
          setTimeout(() => clearInterval(checkExist), 5000);
        }
      } else {
        processIG();
      }
    };

    loadIGScript();

    const fallbackTimer = setTimeout(() => {
      if (window.instgrm) {
        window.instgrm.Embeds.process();
      }
    }, 1500);

    return () => clearTimeout(fallbackTimer);
  }, []);

  useEffect(() => {
    if (activeTab === "instagram") {
      const processIG = () => {
        if (window.instgrm) {
          window.instgrm.Embeds.process();
        }
      };
      processIG();
      const timer1 = setTimeout(processIG, 50);
      const timer2 = setTimeout(processIG, 250);
      const timer3 = setTimeout(processIG, 750);
      const timer4 = setTimeout(processIG, 1500);

      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
        clearTimeout(timer3);
        clearTimeout(timer4);
      };
    }
  }, [activeTab]);

  return (
    <section
      id="social-feed"
      className="py-5 sm:py-12 bg-background relative z-10 overflow-hidden text-left"
    >
      <div className="container mx-auto px-3.5 sm:px-6 max-w-6xl relative z-10">
        <SectionHeader
          icon={<Share2 size={18} />}
          title={t("Social Feed")}
          subtitle={t("Social Feed Subtitle")}
          mascotSrc="/Coura - Peace.webp"
          mascotAlt="Coura mascot celebrating"
          className="mb-4 sm:mb-6"
        />

        {/* Studio Capsule Platform Switcher */}
        <AnimatedSection delay={0.04}>
          <div className="flex justify-center mb-4 sm:mb-6">
            <div className="relative inline-flex items-center gap-0.5 sm:gap-1 bg-card border border-border p-1 sm:p-1.5 rounded-full shadow-2xs">
              <button
                type="button"
                onClick={() => setActiveTab("linkedin")}
                className={`relative flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-bold transition-colors duration-200 cursor-pointer ${
                  activeTab === "linkedin"
                    ? "text-[var(--p-obsidian-on)]"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {activeTab === "linkedin" && (
                  <motion.div
                    layoutId="socialActiveTabPill"
                    className="absolute inset-0 rounded-full bg-[var(--p-obsidian)] shadow-xs z-0"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5 sm:gap-2">
                  <Linkedin size={13} />
                  <span>{t("LinkedIn Updates")}</span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("instagram")}
                className={`relative flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-bold transition-colors duration-200 cursor-pointer ${
                  activeTab === "instagram"
                    ? "text-[var(--p-accent-on)]"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {activeTab === "instagram" && (
                  <motion.div
                    layoutId="socialActiveTabPill"
                    className="absolute inset-0 rounded-full z-0"
                    style={{ background: "var(--p-accent-gradient)" }}
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5 sm:gap-2">
                  <Instagram size={13} />
                  <span>{t("Instagram Posts")}</span>
                </span>
              </button>
            </div>
          </div>
        </AnimatedSection>

        <div className="min-h-[390px] sm:min-h-[440px] relative w-full">
          <AnimatePresence mode="wait">
            {activeTab === "linkedin" && (
              <motion.div
                key="linkedin"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
                className="space-y-4 sm:space-y-6"
              >
                <div className="relative group/social">
                  <div ref={liEmblaRef} className="overflow-hidden py-1">
                    <div className="flex gap-3 sm:gap-5 items-stretch">
                      {dynamicLinkedIn.map((post, i) => {
                        const isActive = liActiveIndex === i;
                        return (
                          <div
                            key={post.id}
                            className="flex-[0_0_85%] sm:flex-[0_0_46%] lg:flex-[0_0_31.5%] min-w-0 flex"
                          >
                            <motion.div
                              animate={{
                                scale: isActive ? 1 : 0.98,
                                opacity: isActive ? 1 : 0.78,
                              }}
                              transition={{ duration: 0.25, ease: "easeOut" }}
                              className="relative studio-bento-card studio-bento-card-hover p-2.5 sm:p-3 flex flex-col h-[390px] sm:h-[440px] w-full overflow-hidden"
                            >
                              <a
                                href="https://www.linkedin.com/in/rakha05"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="absolute inset-0 z-30 cursor-pointer"
                                aria-label="Visit LinkedIn Profile"
                              />
                              <div className="px-3.5 py-2.5 rounded-[16px] bg-secondary border border-border flex items-center gap-2.5 text-xs font-bold text-foreground shrink-0 z-10 mb-2.5">
                                <div className="w-6 h-6 rounded-full bg-[#0A66C2] flex items-center justify-center shrink-0">
                                  <Linkedin size={12} className="text-white" />
                                </div>
                                <span className="truncate">{post.label}</span>
                                <div className="ml-auto flex items-center gap-1 font-normal text-[10px] text-muted-foreground font-mono shrink-0">
                                  <Calendar size={10} />
                                  <span>#{i + 1}</span>
                                </div>
                              </div>

                              <div className="flex-1 w-full relative rounded-[18px] overflow-hidden bg-secondary border border-border">
                                {loadingStates[post.id] && (
                                  <div className="absolute inset-0 p-5 flex flex-col gap-4 bg-card">
                                    <div className="flex items-center gap-3">
                                      <Skeleton className="w-10 h-10 rounded-full shrink-0" />
                                      <div className="flex-1 space-y-2">
                                        <Skeleton className="h-3.5 w-32 rounded" />
                                        <Skeleton className="h-2.5 w-24 rounded" />
                                      </div>
                                    </div>
                                    <div className="space-y-2">
                                      <Skeleton className="h-3 w-full rounded" />
                                      <Skeleton className="h-3 w-5/6 rounded" />
                                    </div>
                                    <Skeleton className="flex-1 w-full rounded-xl" />
                                  </div>
                                )}
                                <iframe
                                  src={post.url}
                                  height="395"
                                  width="100%"
                                  frameBorder="0"
                                  allowFullScreen={true}
                                  title={post.label}
                                  onLoad={() => handleIframeLoad(post.id)}
                                  className={`w-full transition-opacity duration-500 ${
                                    loadingStates[post.id] ? "opacity-0" : "opacity-100"
                                  }`}
                                />
                              </div>
                            </motion.div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => liEmblaApi?.scrollPrev()}
                    className="hidden sm:flex absolute sm:-left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-card border border-border shadow-md text-foreground items-center justify-center hover:bg-[var(--p-obsidian)] hover:text-[var(--p-obsidian-on)] transition-all cursor-pointer"
                    aria-label="Previous post"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => liEmblaApi?.scrollNext()}
                    className="hidden sm:flex absolute sm:-right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-card border border-border shadow-md text-foreground items-center justify-center hover:bg-[var(--p-obsidian)] hover:text-[var(--p-obsidian-on)] transition-all cursor-pointer"
                    aria-label="Next post"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>

                <div className="flex flex-row items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => liEmblaApi?.scrollPrev()}
                      className="sm:hidden w-7 h-7 rounded-full bg-card border border-border flex items-center justify-center text-foreground cursor-pointer shrink-0"
                      aria-label="Previous post"
                    >
                      <ChevronLeft size={13} />
                    </button>
                    <div className="flex items-center gap-1.5">
                      {dynamicLinkedIn.map((_, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => liEmblaApi?.scrollTo(i)}
                          className={`carousel-dot ${liActiveIndex === i ? "active" : ""}`}
                          aria-label={`Go to LinkedIn post ${i + 1}`}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => liEmblaApi?.scrollNext()}
                      className="sm:hidden w-7 h-7 rounded-full bg-card border border-border flex items-center justify-center text-foreground cursor-pointer shrink-0"
                      aria-label="Next post"
                    >
                      <ChevronRight size={13} />
                    </button>
                  </div>

                  <a
                    href="https://www.linkedin.com/in/rakha05"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="studio-btn-obsidian px-3.5 sm:px-6 py-2 sm:py-2.5 text-[11px] sm:text-xs shrink-0"
                  >
                    <Linkedin size={13} />
                    <span>Follow LinkedIn</span>
                    <ExternalLink size={11} />
                  </a>
                </div>
              </motion.div>
            )}

            {activeTab === "instagram" && (
              <motion.div
                key="instagram"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
                className="space-y-4 sm:space-y-6"
              >
                <div className="relative group/social">
                  <div ref={igEmblaRef} className="overflow-hidden py-1">
                    <div className="flex gap-3 sm:gap-5 items-stretch">
                      {dynamicInstagram.map((post, i) => {
                        const isActive = igActiveIndex === i;
                        return (
                          <div
                            key={post.id}
                            className="flex-[0_0_85%] sm:flex-[0_0_46%] lg:flex-[0_0_31.5%] min-w-0 flex"
                          >
                            <motion.div
                              animate={{
                                scale: isActive ? 1 : 0.98,
                                opacity: isActive ? 1 : 0.78,
                              }}
                              transition={{ duration: 0.25, ease: "easeOut" }}
                              className="relative studio-bento-card studio-bento-card-hover p-2.5 sm:p-3 flex flex-col h-[390px] sm:h-[440px] w-full overflow-hidden"
                            >
                              <a
                                href="https://www.instagram.com/couraa0"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="absolute inset-0 z-30 cursor-pointer"
                                aria-label="Visit Instagram Profile"
                              />
                              <div className="px-3.5 py-2.5 rounded-[16px] bg-secondary border border-border flex items-center gap-2.5 text-xs font-bold text-foreground shrink-0 z-10 mb-2.5">
                                <div
                                  className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                                  style={{ background: "var(--p-accent-gradient)" }}
                                >
                                  <Instagram size={12} className="text-white" />
                                </div>
                                <span className="truncate">{post.label}</span>
                              </div>

                              <div className="flex-1 w-full p-3 rounded-[18px] bg-secondary border border-border flex justify-center items-start min-h-[350px] relative overflow-hidden">
                                {igScriptBlocked ? (
                                  <div className="w-full flex flex-col bg-card rounded-[16px] border border-border overflow-hidden p-3.5">
                                    <div className="flex items-center gap-2.5 mb-3">
                                      <div
                                        className="w-8 h-8 rounded-full p-[1.5px]"
                                        style={{ background: "var(--p-accent-gradient)" }}
                                      >
                                        <div className="w-full h-full rounded-full bg-card p-[1px]">
                                          <img
                                            src="/Coura - Peace.webp"
                                            alt="Coura"
                                            className="w-full h-full rounded-full object-cover"
                                          />
                                        </div>
                                      </div>
                                      <div className="flex flex-col text-left">
                                        <span className="text-xs font-bold text-foreground">
                                          couraa0
                                        </span>
                                        <span className="text-[10px] text-muted-foreground">
                                          Instagram Post
                                        </span>
                                      </div>
                                    </div>

                                    <div className="w-full aspect-[4/3] rounded-[14px] bg-secondary flex items-center justify-center border border-border relative">
                                      <Instagram
                                        size={34}
                                        style={{ color: "var(--p-accent)" }}
                                        className="opacity-65"
                                      />
                                      <span className="absolute bottom-2 right-2 text-[10px] font-bold text-foreground bg-card px-2.5 py-0.5 rounded-full border border-border">
                                        Open Post ↗
                                      </span>
                                    </div>

                                    <p className="text-xs text-muted-foreground text-left line-clamp-2 leading-relaxed mt-3 m-0">
                                      Check out my latest post and updates on Instagram! Tap this card to open.
                                    </p>
                                  </div>
                                ) : (
                                  <div
                                    className="w-full flex justify-center"
                                    dangerouslySetInnerHTML={{
                                      __html: post.embedHtml,
                                    }}
                                  />
                                )}
                              </div>
                            </motion.div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => igEmblaApi?.scrollPrev()}
                    className="hidden sm:flex absolute sm:-left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-card border border-border shadow-md text-foreground items-center justify-center hover:bg-[var(--p-obsidian)] hover:text-[var(--p-obsidian-on)] transition-all cursor-pointer"
                    aria-label="Previous post"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => igEmblaApi?.scrollNext()}
                    className="hidden sm:flex absolute sm:-right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-card border border-border shadow-md text-foreground items-center justify-center hover:bg-[var(--p-obsidian)] hover:text-[var(--p-obsidian-on)] transition-all cursor-pointer"
                    aria-label="Next post"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>

                <div className="flex flex-row items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => igEmblaApi?.scrollPrev()}
                      className="sm:hidden w-7 h-7 rounded-full bg-card border border-border flex items-center justify-center text-foreground cursor-pointer shrink-0"
                      aria-label="Previous post"
                    >
                      <ChevronLeft size={13} />
                    </button>
                    <div className="flex items-center gap-1.5">
                      {dynamicInstagram.map((_, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => igEmblaApi?.scrollTo(i)}
                          className={`carousel-dot ${igActiveIndex === i ? "active" : ""}`}
                          aria-label={`Go to Instagram post ${i + 1}`}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => igEmblaApi?.scrollNext()}
                      className="sm:hidden w-7 h-7 rounded-full bg-card border border-border flex items-center justify-center text-foreground cursor-pointer shrink-0"
                      aria-label="Next post"
                    >
                      <ChevronRight size={13} />
                    </button>
                  </div>

                  <a
                    href="https://www.instagram.com/couraa0"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="studio-btn-accent px-3.5 sm:px-6 py-2 sm:py-2.5 text-[11px] sm:text-xs shrink-0"
                  >
                    <Instagram size={13} />
                    <span>Follow IG</span>
                    <ExternalLink size={11} />
                  </a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
