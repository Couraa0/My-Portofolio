import { motion, useMotionValue, useTransform, type PanInfo } from "framer-motion";
import {
  ArrowUpRight,
  Copy,
  Check,
  Globe,
  Linkedin,
  Github,
  Instagram,
  Mail,
  Sparkles,
  Lock,
  ExternalLink,
  ChevronsRight,
  ChevronsLeft,
} from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import type { BioLinkId, BioLinkItem } from "@/data/bioLinks";
import { TiltGlassCard } from "@/components/bio/TiltGlassCard";

function WhatsAppIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
      <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
    </svg>
  );
}

const ICON_MAP: Record<BioLinkId, ReactNode> = {
  portfolio: <Globe size={22} strokeWidth={2} />,
  linkedin: <Linkedin size={20} strokeWidth={2} />,
  github: <Github size={20} strokeWidth={2} />,
  instagram: <Instagram size={20} strokeWidth={2} />,
  whatsapp: <WhatsAppIcon />,
  gmail: <Mail size={20} strokeWidth={2} />,
};

function Icon3DBadge({
  id,
  iconBg,
  accentHex,
  size = "md",
  active = false,
}: {
  id: BioLinkId;
  iconBg: string;
  accentHex: string;
  size?: "md" | "lg";
  active?: boolean;
}) {
  const dim = size === "lg" ? "w-12 h-12 sm:w-14 sm:h-14" : "w-11 h-11";
  return (
    <div
      className={`relative ${dim} rounded-2xl text-white flex items-center justify-center shrink-0 transition-all duration-300 ${
        active ? "scale-110 -rotate-3" : "group-hover:scale-110 group-hover:-rotate-3"
      }`}
      style={{
        background: iconBg,
        boxShadow: `0 12px 24px -6px ${accentHex}80, inset 0 -3px 0 rgba(0,0,0,0.22), inset 0 1.5px 1px rgba(255,255,255,0.6)`,
      }}
    >
      <div
        className="pointer-events-none absolute inset-x-1 top-1 h-1/2 rounded-t-xl"
        style={{
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0) 100%)",
        }}
      />
      <span className="relative z-10 drop-shadow-sm">{ICON_MAP[id]}</span>
    </div>
  );
}

const liquidGlassLight = {
  background:
    "linear-gradient(135deg, rgba(255, 255, 255, 0.97) 0%, rgba(255, 255, 255, 0.91) 100%)",
  backdropFilter: "blur(20px)",
  WebkitBackdropFilter: "blur(20px)",
  border: "1.5px solid rgba(255, 255, 255, 1)",
  boxShadow:
    "0 18px 40px -14px rgba(3, 105, 161, 0.25), inset 0 1.5px 1px rgba(255, 255, 255, 1)",
};

const liquidGlassDark = {
  background:
    "linear-gradient(145deg, rgba(13, 25, 52, 0.84) 0%, rgba(6, 14, 34, 0.78) 100%)",
  backdropFilter: "blur(24px) saturate(175%)",
  WebkitBackdropFilter: "blur(24px) saturate(175%)",
  border: "1px solid rgba(56, 189, 248, 0.22)",
  boxShadow:
    "0 20px 45px -14px rgba(0, 0, 0, 0.68), 0 0 24px -10px rgba(14, 165, 233, 0.12), inset 0 1px 0 rgba(186, 230, 253, 0.15)",
};

function openDestinationUrl(url: string) {
  if (url.startsWith("mailto:")) {
    window.location.href = url;
    return;
  }
  const opened = window.open(url, "_blank", "noopener,noreferrer");
  if (!opened) {
    const temp = document.createElement("a");
    temp.href = url;
    temp.target = "_blank";
    temp.rel = "noopener noreferrer";
    document.body.appendChild(temp);
    temp.click();
    document.body.removeChild(temp);
  }
}

interface SwipeLaunchCardProps {
  item: BioLinkItem;
  roundedClass: string;
  cardStyle: React.CSSProperties;
  onHover: (item: BioLinkItem | null) => void;
  onVisit?: (id: BioLinkId) => void;
  children: (active: boolean) => ReactNode;
}

function SwipeLaunchCard({
  item,
  roundedClass,
  cardStyle,
  onHover,
  onVisit,
  children,
}: SwipeLaunchCardProps) {
  const x = useMotionValue(0);
  const trackOpacity = useTransform(x, [-120, -14, 0, 14, 120], [1, 0.3, 0, 0.3, 1]);
  const leftHintOpacity = useTransform(x, [0, 18, 80], [0, 0.75, 1]);
  const rightHintOpacity = useTransform(x, [-80, -18, 0], [1, 0.75, 0]);
  const [swipeDir, setSwipeDir] = useState<"left" | "right" | null>(null);
  const [launching, setLaunching] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isSwiping, setIsSwiping] = useState(false);
  const draggedRef = useRef(false);

  const isActive = isHovered || isSwiping || launching;

  const triggerLaunch = () => {
    setLaunching(true);
    onVisit?.(item.id);
    toast.success(`Opening ${item.title}...`);
    openDestinationUrl(item.url);
    setTimeout(() => setLaunching(false), 750);
  };

  const handleDragStart = () => {
    setIsSwiping(true);
    onHover(item);
  };

  const handleDrag = (_e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (!isSwiping) {
      setIsSwiping(true);
      onHover(item);
    }
    if (Math.abs(info.offset.x) > 8) {
      draggedRef.current = true;
    }
    if (info.offset.x >= 68) {
      setSwipeDir("right");
    } else if (info.offset.x <= -68) {
      setSwipeDir("left");
    } else {
      setSwipeDir(null);
    }
  };

  const handleDragEnd = (_e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const passedThreshold =
      Math.abs(info.offset.x) >= 68 || Math.abs(info.velocity.x) >= 420;
    setSwipeDir(null);
    setIsSwiping(false);

    if (passedThreshold) {
      triggerLaunch();
    } else if (!isHovered) {
      onHover(null);
    }

    setTimeout(() => {
      draggedRef.current = false;
    }, 150);
  };

  const handleClick = () => {
    if (draggedRef.current) return;
    onVisit?.(item.id);
    openDestinationUrl(item.url);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      triggerLaunch();
    }
  };

  return (
    <div className={`relative ${roundedClass} overflow-hidden select-none`}>
      {/* Revealed Swipe-to-Launch Track Underneath */}
      <motion.div
        style={{
          opacity: launching ? 1 : trackOpacity,
          background: item.iconBg,
        }}
        className={`absolute inset-0 ${roundedClass} flex items-center justify-between px-5 text-white pointer-events-none`}
        aria-hidden="true"
      >
        {/* Left side (visible when swiping right) */}
        <motion.div
          style={{ opacity: launching ? 1 : leftHintOpacity }}
          className="flex items-center gap-2 font-heading font-bold text-xs sm:text-sm"
        >
          <span className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
            <ExternalLink size={15} />
          </span>
          <span className="flex items-center gap-1">
            {swipeDir === "right" || launching ? `Opening ${item.title}...` : "Swipe to Open"}
            <ChevronsRight size={15} className="animate-pulse" />
          </span>
        </motion.div>

        {/* Right side (visible when swiping left) */}
        <motion.div
          style={{ opacity: launching ? 1 : rightHintOpacity }}
          className="flex items-center gap-2 font-heading font-bold text-xs sm:text-sm ml-auto"
        >
          <span className="flex items-center gap-1">
            <ChevronsLeft size={15} className="animate-pulse" />
            {swipeDir === "left" || launching ? `Opening ${item.title}...` : "Swipe to Open"}
          </span>
          <span className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
            <ExternalLink size={15} />
          </span>
        </motion.div>
      </motion.div>

      {/* Foreground Draggable Card */}
      <motion.div
        role="link"
        tabIndex={0}
        aria-label={`${item.title} — ${item.handle} (tap or swipe left/right to open)`}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.42}
        dragTransition={{ bounceStiffness: 380, bounceDamping: 28 }}
        onDragStart={handleDragStart}
        onDrag={handleDrag}
        onDragEnd={handleDragEnd}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => {
          setIsHovered(true);
          onHover(item);
        }}
        onMouseLeave={() => {
          setIsHovered(false);
          if (!isSwiping) onHover(null);
        }}
        onFocus={() => {
          setIsHovered(true);
          onHover(item);
        }}
        onBlur={() => {
          setIsHovered(false);
          if (!isSwiping) onHover(null);
        }}
        animate={
          launching
            ? { scale: [1, 0.97, 1] }
            : isActive
              ? { scale: 1.012 }
              : { scale: 1 }
        }
        transition={{ duration: 0.24 }}
        style={{
          x,
          touchAction: "pan-y",
          ...cardStyle,
          ...(isActive
            ? {
                boxShadow: `0 22px 44px -12px ${item.accentHex}55, inset 0 1.5px 1px rgba(255, 255, 255, 1)`,
                borderColor: `${item.accentHex}60`,
              }
            : {}),
        }}
        className={`group relative block h-full ${roundedClass} overflow-hidden cursor-grab active:cursor-grabbing transition-[box-shadow,border-color] duration-300`}
      >
        {/* Launch Flash Overlay when Swipe Threshold Fires */}
        {launching && (
          <motion.div
            initial={{ opacity: 0.55 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.65 }}
            className="pointer-events-none absolute inset-0 z-30"
            style={{ background: item.iconBg }}
          />
        )}
        {children(isActive)}
      </motion.div>
    </div>
  );
}

interface FeaturedPortfolioCardProps {
  item: BioLinkItem;
  isDark: boolean;
  onHover: (item: BioLinkItem | null) => void;
  visited?: boolean;
  onVisit?: (id: BioLinkId) => void;
}

export function FeaturedPortfolioCard({
  item,
  isDark,
  onHover,
  visited = false,
  onVisit,
}: FeaturedPortfolioCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.15 }}
    >
      <TiltGlassCard
        maxTilt={4.5}
        glowColor="rgba(255, 255, 255, 0.38)"
        className="rounded-3xl"
      >
        <SwipeLaunchCard
          item={item}
          roundedClass="rounded-3xl"
          cardStyle={isDark ? liquidGlassDark : liquidGlassLight}
          onHover={onHover}
          onVisit={onVisit}
        >
          {(active) => (
            <>
              {/* Subtle bottom colored accent bar on hover / swipe */}
              <div
                className={`absolute bottom-0 left-6 right-6 h-[2.5px] rounded-t-full transition-opacity duration-300 pointer-events-none z-20 ${
                  active ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                }`}
                style={{ background: item.iconBg }}
              />

              {/* Mini Frosted Glass Browser Header */}
              <div
                className="relative z-10 flex items-center justify-between gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 border-b"
                style={{
                  borderColor: isDark ? "rgba(125, 211, 252, 0.15)" : "#e2e8f0",
                  backgroundColor: isDark ? "rgba(7, 19, 41, 0.45)" : "rgba(248, 250, 252, 0.95)",
                }}
              >
                <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                  <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full" style={{ backgroundColor: "#fb7185" }} />
                  <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full" style={{ backgroundColor: "#fbbf24" }} />
                  <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full" style={{ backgroundColor: "#34d399" }} />
                </div>

                <div className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-0.5 rounded-full bg-white/70 dark:bg-slate-900/75 border border-white/80 dark:border-sky-400/25 text-[10px] font-mono text-slate-800 dark:text-sky-300 shadow-sm min-w-0">
                  <Lock size={9} className="text-blue-700 dark:text-sky-400 shrink-0" />
                  <span className="truncate">
                    <span className="hidden sm:inline">https://</span>
                    {item.handle}
                  </span>
                </div>

                <span
                  className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-0.5 rounded-full text-[8px] sm:text-[9px] font-bold uppercase tracking-wider shadow-sm whitespace-nowrap shrink-0"
                  style={{
                    background: "linear-gradient(135deg, #1d4ed8 0%, #2563eb 60%, #4338ca 100%)",
                    color: "#ffffff",
                  }}
                >
                  <Sparkles size={8} className="shrink-0" />
                  <span>{item.badge}</span>
                </span>
              </div>

              {/* Browser Body */}
              <div className="relative z-10 p-3.5 sm:p-5 flex items-center justify-between gap-2.5 sm:gap-4">
                <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                  <Icon3DBadge
                    id={item.id}
                    iconBg={item.iconBg}
                    accentHex={item.accentHex}
                    size="lg"
                    active={active}
                  />

                  <div className="min-w-0 text-left">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2
                        className={`font-heading font-extrabold text-[15px] sm:text-lg leading-tight transition-colors ${
                          active
                            ? "text-blue-800 dark:text-sky-300"
                            : "text-slate-900 dark:text-white group-hover:text-blue-800 dark:group-hover:text-sky-300"
                        }`}
                      >
                        {item.title}
                      </h2>
                      {visited && (
                        <span className="text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded-full bg-blue-500/10 dark:bg-sky-500/20 text-blue-800 dark:text-sky-300 whitespace-nowrap">
                          Visited ✓
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] sm:text-xs text-slate-800/85 dark:text-slate-200/90 mt-1 line-clamp-2 leading-relaxed font-medium">
                      {item.subtitle}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-2">
                  <motion.img
                    src="/Coura - Idea.webp"
                    alt="Coura presenting portfolio"
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
                    className={`hidden sm:block w-12 h-12 sm:w-14 sm:h-14 object-contain drop-shadow-md transition-transform duration-300 select-none pointer-events-none ${
                      active ? "scale-110 -rotate-6" : "group-hover:scale-110 group-hover:-rotate-6"
                    }`}
                    draggable={false}
                  />
                  <div
                    className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl border flex items-center justify-center transition-all duration-300 shadow-sm ${
                      active
                        ? "bg-blue-600 text-white border-blue-600"
                        : "border-slate-200/80 dark:border-sky-400/25 bg-white/80 dark:bg-slate-950/60 text-slate-800 dark:text-slate-200 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600"
                    }`}
                  >
                    <ArrowUpRight
                      size={17}
                      className={`transition-transform ${
                        active
                          ? "translate-x-0.5 -translate-y-0.5"
                          : "group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      }`}
                    />
                  </div>
                </div>
              </div>
            </>
          )}
        </SwipeLaunchCard>
      </TiltGlassCard>
    </motion.div>
  );
}

interface BioLinkCardProps {
  item: BioLinkItem;
  isDark: boolean;
  index: number;
  onHover: (item: BioLinkItem | null) => void;
  fullWidth?: boolean;
  copyValue?: string;
  visited?: boolean;
  onVisit?: (id: BioLinkId) => void;
}

export function BioLinkCard({
  item,
  isDark,
  index,
  onHover,
  fullWidth = false,
  copyValue,
  visited = false,
  onVisit,
}: BioLinkCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!copyValue) return;
    try {
      await navigator.clipboard.writeText(copyValue);
      setCopied(true);
      toast.success(`${copyValue} copied to clipboard!`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy to clipboard.");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.12 + index * 0.06 }}
      className={fullWidth ? "col-span-1 sm:col-span-2" : "col-span-1"}
    >
      <TiltGlassCard
        maxTilt={fullWidth ? 3.5 : 6}
        glowColor="rgba(255, 255, 255, 0.36)"
        className="rounded-2xl h-full"
      >
        <SwipeLaunchCard
          item={item}
          roundedClass="rounded-2xl"
          cardStyle={isDark ? liquidGlassDark : liquidGlassLight}
          onHover={onHover}
          onVisit={onVisit}
        >
          {(active) => (
            <div className="relative h-full p-4 flex flex-col justify-between">
              {/* Platform-specific subtle background texture */}
              {item.id === "github" && (
                <div
                  className={`pointer-events-none absolute right-3 bottom-3 grid grid-cols-4 gap-1 transition-opacity ${
                    active ? "opacity-45" : "opacity-25 group-hover:opacity-45"
                  }`}
                  aria-hidden="true"
                >
                  {[0.3, 0.8, 0.5, 1, 0.6, 0.2, 0.9, 0.4].map((op, i) => (
                    <span
                      key={i}
                      className="w-2 h-2 rounded-[2px]"
                      style={{ backgroundColor: isDark ? "#818cf8" : "#3730a3", opacity: op }}
                    />
                  ))}
                </div>
              )}

              {item.id === "gmail" && (
                <div
                  className="pointer-events-none absolute top-0 left-0 right-0 h-[3px] opacity-75"
                  style={{
                    background:
                      "repeating-linear-gradient(135deg, #2563eb 0 10px, transparent 10px 16px, #0ea5e9 16px 26px, transparent 26px 32px)",
                  }}
                />
              )}

              {/* Subtle bottom colored accent bar on hover / swipe */}
              <div
                className={`absolute bottom-0 left-5 right-5 h-[2.5px] rounded-t-full transition-opacity duration-300 pointer-events-none ${
                  active ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                }`}
                style={{ background: item.iconBg }}
              />

              {/* Top Row: 3D Icon + Title + Actions */}
              <div
                className={`relative z-10 flex justify-between gap-2.5 ${
                  fullWidth ? "items-center sm:items-start" : "items-start"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon3DBadge
                    id={item.id}
                    iconBg={item.iconBg}
                    accentHex={item.accentHex}
                    active={active}
                  />

                  <div className="min-w-0 text-left">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h3 className="font-heading font-extrabold text-sm sm:text-[15px] text-slate-900 dark:text-white truncate">
                        {item.title}
                      </h3>
                      {item.id === "whatsapp" ? (
                        <span
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold shrink-0"
                          style={{
                            backgroundColor: isDark
                              ? "rgba(16, 185, 129, 0.2)"
                              : "rgba(16, 185, 129, 0.12)",
                            color: isDark ? "#34d399" : "#047857",
                            border: "1px solid rgba(16, 185, 129, 0.35)",
                          }}
                        >
                          <span
                            className="relative inline-flex items-center justify-center shrink-0"
                            style={{ width: 8, height: 8 }}
                          >
                            <span
                              className="absolute inset-0 rounded-full animate-ping"
                              style={{ backgroundColor: "rgba(16, 185, 129, 0.6)" }}
                            />
                            <svg
                              width="6"
                              height="6"
                              viewBox="0 0 6 6"
                              className="relative block"
                              aria-hidden="true"
                            >
                              <circle cx="3" cy="3" r="3" fill="#10b981" />
                            </svg>
                          </span>
                          Online
                        </span>
                      ) : (
                        item.badge && (
                          <span
                            className={`${
                              fullWidth ? "inline-flex" : "hidden sm:inline-flex"
                            } text-[8px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md whitespace-nowrap`}
                            style={{
                              backgroundColor: isDark
                                ? `${item.accentHex}30`
                                : `${item.accentHex}14`,
                              color: isDark ? "#bae6fd" : item.accentHex,
                            }}
                          >
                            {item.badge}
                          </span>
                        )
                      )}
                    </div>
                    <p
                      className={`${
                        fullWidth ? "hidden sm:block break-all" : "truncate"
                      } text-[11px] font-mono text-slate-800/80 dark:text-slate-300 mt-0.5 font-medium`}
                    >
                      {item.handle}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {copyValue && (
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={handleCopy}
                      title={`Copy ${copyValue}`}
                      aria-label={`Copy ${copyValue}`}
                      className="h-8 px-2.5 rounded-xl border border-slate-200 dark:border-sky-400/25 bg-slate-50 dark:bg-slate-900/75 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1 transition-all active:scale-95 shadow-sm"
                    >
                      {copied ? (
                        <>
                          <Check size={12} className="text-emerald-600 dark:text-emerald-400" />
                          <span className="text-emerald-700 dark:text-emerald-400">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy size={12} />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  )}

                  <div
                    className={`relative w-8 h-8 rounded-xl border border-slate-200 dark:border-sky-400/25 bg-slate-50 dark:bg-slate-950/60 flex items-center justify-center transition-all duration-300 shadow-sm ${
                      active
                        ? "text-white"
                        : "text-slate-700 dark:text-slate-200 group-hover:text-white"
                    }`}
                  >
                    <div
                      className={`absolute inset-0 rounded-xl transition-opacity duration-300 ${
                        active ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                      }`}
                      style={{ background: item.iconBg }}
                    />
                    <ArrowUpRight
                      size={15}
                      className={`relative z-10 transition-transform ${
                        active
                          ? "translate-x-0.5 -translate-y-0.5"
                          : "group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      }`}
                    />
                  </div>
                </div>
              </div>

              {/* Mobile Full Email Chip (prevents truncation on narrow screens) */}
              {fullWidth && (
                <div className="sm:hidden relative z-10 mt-2.5 px-2.5 py-1.5 rounded-xl bg-blue-50/80 dark:bg-sky-500/10 border border-blue-200/70 dark:border-sky-400/20 flex items-center gap-1.5 text-left">
                  <Mail size={12} className="text-blue-600 dark:text-sky-400 shrink-0" />
                  <span className="text-[11px] font-mono font-semibold text-slate-800 dark:text-sky-200 break-all leading-snug">
                    {item.handle}
                  </span>
                </div>
              )}

              {/* Bottom Row: Subtitle + Mini Mascot Sticker on Hover / Swipe */}
              <div className="relative z-10 mt-3 flex items-end justify-between gap-2">
                <p className="min-w-0 flex-1 flex items-center gap-1.5 text-xs text-slate-800/85 dark:text-slate-200/90 text-left leading-relaxed font-medium">
                  <span className={!fullWidth ? "truncate" : ""}>{item.subtitle}</span>
                  {visited && (
                    <span className="shrink-0 text-[10px] font-mono text-blue-800 dark:text-sky-300 font-bold whitespace-nowrap">
                      · Visited ✓
                    </span>
                  )}
                </p>

                <img
                  src={item.mascot.image}
                  alt={item.mascot.alt}
                  className={`w-8 h-8 object-contain transition-all duration-300 shrink-0 pointer-events-none select-none drop-shadow-md ${
                    active
                      ? "opacity-100 scale-100 translate-y-0"
                      : "opacity-0 scale-75 translate-y-2 group-hover:opacity-100 group-hover:scale-100 group-hover:translate-y-0"
                  }`}
                  draggable={false}
                />
              </div>
            </div>
          )}
        </SwipeLaunchCard>
      </TiltGlassCard>
    </motion.div>
  );
}
