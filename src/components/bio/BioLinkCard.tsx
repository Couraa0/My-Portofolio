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
  const dim =
    size === "lg"
      ? "w-10 h-10 sm:w-14 sm:h-14 [&_svg]:w-[18px] [&_svg]:h-[18px] sm:[&_svg]:w-[22px] sm:[&_svg]:h-[22px]"
      : "w-8 h-8 sm:w-11 sm:h-11 [&_svg]:w-4 [&_svg]:h-4 sm:[&_svg]:w-5 sm:[&_svg]:h-5";
  return (
    <div
      className={`relative ${dim} rounded-xl sm:rounded-2xl text-white flex items-center justify-center shrink-0 transition-all duration-300 ${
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
  background: "#f7f8fa",
  border: "1px solid #ebecef",
  boxShadow: "0 1px 4px rgba(15, 23, 42, 0.02)",
};

const liquidGlassDark = {
  background: "#1e2028",
  border: "1px solid #272932",
  boxShadow: "0 4px 14px -6px rgba(0, 0, 0, 0.45)",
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
        className="rounded-[18px] sm:rounded-3xl"
      >
        <SwipeLaunchCard
          item={item}
          roundedClass="rounded-[18px] sm:rounded-3xl"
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

              {/* Mini Studio Browser Header */}
              <div
                className="relative z-10 flex items-center justify-between gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-1.5 sm:py-2.5 border-b"
                style={{
                  borderColor: isDark ? "#272932" : "#ebecef",
                  backgroundColor: isDark ? "#1e2028" : "#f7f8fa",
                }}
              >
                <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                  <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full" style={{ backgroundColor: "#fb7185" }} />
                  <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full" style={{ backgroundColor: "#fbbf24" }} />
                  <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full" style={{ backgroundColor: "#34d399" }} />
                </div>

                <div className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-0.5 rounded-full bg-card border border-border text-[9.5px] sm:text-[10px] font-mono text-foreground min-w-0">
                  <Lock size={9} style={{ color: "var(--p-accent)" }} className="shrink-0" />
                  <span className="truncate">
                    <span className="hidden sm:inline">https://</span>
                    {item.handle}
                  </span>
                </div>

                <span
                  className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-0.5 rounded-full text-[8px] sm:text-[9px] font-extrabold uppercase tracking-wider shadow-2xs whitespace-nowrap shrink-0"
                  style={{
                    background: "var(--p-obsidian)",
                    color: "var(--p-obsidian-on)",
                  }}
                >
                  <Sparkles size={8} className="shrink-0" />
                  <span>{item.badge}</span>
                </span>
              </div>

              {/* Browser Body */}
              <div className="relative z-10 p-3 sm:p-5 flex items-center justify-between gap-2.5 sm:gap-4">
                <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
                  <Icon3DBadge
                    id={item.id}
                    iconBg={item.iconBg}
                    accentHex={item.accentHex}
                    size="lg"
                    active={active}
                  />

                  <div className="min-w-0 text-left">
                    <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                      <h2 className="font-heading font-extrabold text-[13.5px] sm:text-base leading-tight text-foreground m-0">
                        {item.title}
                      </h2>
                      {visited && (
                        <span className="text-[9px] sm:text-[9.5px] font-semibold px-1.5 sm:px-2 py-0.5 rounded-full studio-badge-accent whitespace-nowrap">
                          Visited ✓
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1 line-clamp-1 sm:line-clamp-2 leading-relaxed font-medium m-0">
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
                    className={`hidden sm:block w-11 h-11 sm:w-12 sm:h-12 object-contain drop-shadow-md transition-transform duration-300 select-none pointer-events-none ${
                      active ? "scale-110 -rotate-6" : "group-hover:scale-110 group-hover:-rotate-6"
                    }`}
                    draggable={false}
                  />
                  <div
                    className={`w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl border flex items-center justify-center transition-all duration-300 shadow-2xs ${
                      active
                        ? "bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)] border-transparent"
                        : "border-border bg-card text-foreground group-hover:bg-[var(--p-obsidian)] group-hover:text-[var(--p-obsidian-on)] group-hover:border-transparent"
                    }`}
                  >
                    <ArrowUpRight
                      size={15}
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
      className={fullWidth ? "col-span-2" : "col-span-1"}
    >
      <TiltGlassCard
        maxTilt={fullWidth ? 3.5 : 6}
        glowColor="rgba(255, 255, 255, 0.36)"
        className="rounded-[15px] sm:rounded-2xl h-full"
      >
        <SwipeLaunchCard
          item={item}
          roundedClass="rounded-[15px] sm:rounded-2xl"
          cardStyle={isDark ? liquidGlassDark : liquidGlassLight}
          onHover={onHover}
          onVisit={onVisit}
        >
          {(active) => (
            <div className="relative h-full p-2.5 sm:p-4 flex flex-col justify-between">
              {/* Platform-specific subtle background texture */}
              {item.id === "github" && (
                <div
                  className={`pointer-events-none absolute right-2.5 bottom-2.5 sm:right-3 sm:bottom-3 hidden sm:grid grid-cols-4 gap-1 transition-opacity ${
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
                  className="pointer-events-none absolute top-0 left-0 right-0 h-[2.5px] opacity-80"
                  style={{ background: "var(--p-accent-gradient)" }}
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
                className={`relative z-10 flex justify-between gap-1.5 sm:gap-2.5 ${
                  fullWidth ? "items-center sm:items-start" : "items-start"
                }`}
              >
                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                  <Icon3DBadge
                    id={item.id}
                    iconBg={item.iconBg}
                    accentHex={item.accentHex}
                    active={active}
                  />

                  <div className="min-w-0 text-left">
                    <div className="flex items-center gap-1 sm:gap-1.5">
                      <h3 className="font-heading font-extrabold text-xs sm:text-[14.5px] text-foreground truncate m-0">
                        {item.title}
                      </h3>
                      {item.id === "whatsapp" ? (
                        <span
                          className="inline-flex items-center gap-1 px-1 sm:px-1.5 py-0.5 rounded-full text-[8.5px] sm:text-[9px] font-bold shrink-0"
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
                            style={{ width: 7, height: 7 }}
                          >
                            <span
                              className="absolute inset-0 rounded-full animate-ping"
                              style={{ backgroundColor: "rgba(16, 185, 129, 0.6)" }}
                            />
                            <svg
                              width="5"
                              height="5"
                              viewBox="0 0 6 6"
                              className="relative block"
                              aria-hidden="true"
                            >
                              <circle cx="3" cy="3" r="3" fill="#10b981" />
                            </svg>
                          </span>
                          <span className="hidden sm:inline">Online</span>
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
                      } text-[10px] sm:text-[11px] font-mono text-muted-foreground mt-0.5 font-medium m-0`}
                    >
                      {item.handle}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                  {copyValue && (
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={handleCopy}
                      title={`Copy ${copyValue}`}
                      aria-label={`Copy ${copyValue}`}
                      className="h-7 sm:h-8 px-2 sm:px-2.5 rounded-lg sm:rounded-xl border border-border bg-card hover:bg-muted text-[10.5px] sm:text-[11px] font-semibold text-foreground inline-flex items-center gap-1 transition-all active:scale-95 shadow-2xs cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check size={11.5} className="text-emerald-600 dark:text-emerald-400" />
                          <span className="text-emerald-700 dark:text-emerald-400">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy size={11.5} />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  )}

                  <div
                    className={`relative w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl border border-border bg-card flex items-center justify-center transition-all duration-300 shadow-2xs ${
                      active ? "text-white border-transparent" : "text-foreground group-hover:text-white group-hover:border-transparent"
                    }`}
                  >
                    <div
                      className={`absolute inset-0 rounded-lg sm:rounded-xl transition-opacity duration-300 ${
                        active ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                      }`}
                      style={{ background: item.iconBg }}
                    />
                    <ArrowUpRight
                      size={13.5}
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
                <div className="sm:hidden relative z-10 mt-2 px-2 py-1 rounded-lg bg-card border border-border flex items-center gap-1.5 text-left">
                  <Mail size={11} style={{ color: "var(--p-accent)" }} className="shrink-0" />
                  <span className="text-[10.5px] font-mono font-semibold text-foreground break-all leading-snug">
                    {item.handle}
                  </span>
                </div>
              )}

              {/* Bottom Row: Subtitle + Mini Mascot Sticker on Hover / Swipe */}
              <div className="relative z-10 mt-1.5 sm:mt-2.5 flex items-end justify-between gap-2">
                <p className="min-w-0 flex-1 flex items-center gap-1 sm:gap-1.5 text-[10.5px] sm:text-xs text-muted-foreground text-left leading-snug sm:leading-relaxed font-medium m-0">
                  <span className="truncate">{item.subtitle}</span>
                  {visited && (
                    <span
                      className="shrink-0 text-[9.5px] sm:text-[10px] font-bold whitespace-nowrap"
                      style={{ color: "var(--p-accent)" }}
                    >
                      · ✓
                    </span>
                  )}
                </p>

                <img
                  src={item.mascot.image}
                  alt={item.mascot.alt}
                  className={`hidden sm:block w-8 h-8 object-contain transition-all duration-300 shrink-0 pointer-events-none select-none drop-shadow-md ${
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
