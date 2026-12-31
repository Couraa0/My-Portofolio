import React, { useEffect, useId, useRef } from "react";

export type ConnectorVariant = "s-curve" | "loop" | "converge" | "terminal";

interface ScrollSectionConnectorProps {
  /** Flow direction for s-curve and loop variants */
  direction?: "ltr" | "rtl";
  /**
   * Architectural connector geometry:
   * - "s-curve": Clean rounded architectural S-curve connecting Card A -> Card B
   * - "loop": Clean symmetric S-curve with a single centered ribbon knot
   * - "converge": Dual-branch merge connecting 2-column cards above into 1 section below
   * - "terminal": Centered vertical-lock connector plugging final section into Footer (100% full at page bottom)
   */
  variant?: ConnectorVariant;
  className?: string;
}

type SubscriberFn = () => void;

const subscribers = new Set<SubscriberFn>();
let sharedRafId: number | null = null;
let listenersBound = false;
let bodyResizeObserver: ResizeObserver | null = null;

function notifyAllSubscribers() {
  if (sharedRafId !== null) return;
  sharedRafId = window.requestAnimationFrame(() => {
    sharedRafId = null;
    subscribers.forEach((fn) => fn());
  });
}

function subscribeScrollBridge(fn: SubscriberFn): () => void {
  subscribers.add(fn);
  if (!listenersBound && typeof window !== "undefined") {
    listenersBound = true;
    window.addEventListener("scroll", notifyAllSubscribers, { passive: true });
    window.addEventListener("resize", notifyAllSubscribers, { passive: true });
    if (typeof ResizeObserver !== "undefined" && document.body) {
      bodyResizeObserver = new ResizeObserver(() => notifyAllSubscribers());
      bodyResizeObserver.observe(document.body);
    }
  }
  return () => {
    subscribers.delete(fn);
    if (subscribers.size === 0 && listenersBound && typeof window !== "undefined") {
      listenersBound = false;
      window.removeEventListener("scroll", notifyAllSubscribers);
      window.removeEventListener("resize", notifyAllSubscribers);
      if (bodyResizeObserver) {
        bodyResizeObserver.disconnect();
        bodyResizeObserver = null;
      }
      if (sharedRafId !== null) {
        window.cancelAnimationFrame(sharedRafId);
        sharedRafId = null;
      }
    }
  };
}

/**
 * Computes normalized [0..1] scroll-draw progress for a connector element,
 * with a mathematical bottom-of-page completion guarantee so EVERY connector
 * (including the lowest ones near the Footer) reaches 100% full (progress = 1)
 * when the visitor has scrolled to the bottom of the page.
 */
function computeConnectorProgress(el: HTMLElement): number {
  const rect = el.getBoundingClientRect();
  const vh = Math.max(1, window.innerHeight);
  const docEl = document.documentElement;
  const scrollTop = window.scrollY || docEl.scrollTop || 0;
  const maxScroll = Math.max(0, docEl.scrollHeight - vh);

  // 1. Standard viewport scroll-draw curve (93% vh -> 55% vh)
  const startY = vh * 0.93;
  const endY = vh * 0.55;
  let progress = (startY - rect.top) / Math.max(1, startY - endY);

  // 2. Bottom-of-page 100% full guarantee across the final 240px of page scroll
  const remaining = Math.max(0, maxScroll - scrollTop);
  if (maxScroll <= 4) {
    progress = 1;
  } else if (remaining <= 240 && rect.top <= vh * 1.05) {
    const t = Math.max(0, Math.min(1, 1 - Math.max(0, remaining - 2) / 238));
    // Smoothstep easing so bottom completion glides organically without snapping
    const smoothBottom = t * t * (3 - 2 * t);
    progress = Math.max(progress, smoothBottom);
  }

  return Math.max(0, Math.min(1, progress));
}

// ── DESKTOP PRECISION ARCHITECTURAL PATHS (viewBox 0 0 1120 68) ──
// Anchored at exact card column centers: Left Card = 280 (25%), Center = 560 (50%), Right Card = 840 (75%)
const DESK_GEOMETRY = {
  "s-curve-ltr": {
    primary: "M 280 5 C 280 34, 420 34, 560 34 C 700 34, 840 34, 840 63",
    secondary: null,
    starts: [{ cx: 280, cy: 5 }],
    mid: { cx: 560, cy: 34 },
    end: { cx: 840, cy: 63 },
  },
  "s-curve-rtl": {
    primary: "M 840 5 C 840 34, 700 34, 560 34 C 420 34, 280 34, 280 63",
    secondary: null,
    starts: [{ cx: 840, cy: 5 }],
    mid: { cx: 560, cy: 34 },
    end: { cx: 280, cy: 63 },
  },
  "loop-ltr": {
    primary:
      "M 280 5 C 280 34, 455 34, 536 34 C 574 34, 576 13, 560 13 C 544 13, 546 55, 584 55 C 665 55, 840 34, 840 63",
    secondary: null,
    starts: [{ cx: 280, cy: 5 }],
    mid: { cx: 560, cy: 34 },
    end: { cx: 840, cy: 63 },
  },
  "loop-rtl": {
    primary:
      "M 840 5 C 840 34, 665 34, 584 34 C 546 34, 544 13, 560 13 C 576 13, 574 55, 536 55 C 455 55, 280 34, 280 63",
    secondary: null,
    starts: [{ cx: 840, cy: 5 }],
    mid: { cx: 560, cy: 34 },
    end: { cx: 280, cy: 63 },
  },
  converge: {
    primary: "M 280 5 C 280 34, 560 22, 560 42 L 560 63",
    secondary: "M 840 5 C 840 34, 560 22, 560 42 L 560 63",
    starts: [
      { cx: 280, cy: 5 },
      { cx: 840, cy: 5 },
    ],
    mid: { cx: 560, cy: 38 },
    end: { cx: 560, cy: 63 },
  },
  terminal: {
    primary: "M 380 5 C 380 32, 560 22, 560 42 L 560 63",
    secondary: "M 740 5 C 740 32, 560 22, 560 42 L 560 63",
    starts: [
      { cx: 380, cy: 5 },
      { cx: 740, cy: 5 },
    ],
    mid: { cx: 560, cy: 38 },
    end: { cx: 560, cy: 63 },
  },
} as const;

// ── MOBILE PRECISION ARCHITECTURAL PATHS (viewBox 0 0 390 54) ──
// Clean, compact proportions for 360px-430px screens — zero card overlap!
const MOB_GEOMETRY = {
  "s-curve-ltr": {
    primary: "M 78 5 C 78 27, 136 27, 195 27 C 254 27, 312 27, 312 49",
    secondary: null,
    starts: [{ cx: 78, cy: 5 }],
    mid: { cx: 195, cy: 27 },
    end: { cx: 312, cy: 49 },
  },
  "s-curve-rtl": {
    primary: "M 312 5 C 312 27, 254 27, 195 27 C 136 27, 78 27, 78 49",
    secondary: null,
    starts: [{ cx: 312, cy: 5 }],
    mid: { cx: 195, cy: 27 },
    end: { cx: 78, cy: 49 },
  },
  "loop-ltr": {
    primary:
      "M 74 5 C 74 27, 148 27, 180 27 C 202 27, 203 11, 195 11 C 187 11, 188 43, 210 43 C 242 43, 316 27, 316 49",
    secondary: null,
    starts: [{ cx: 74, cy: 5 }],
    mid: { cx: 195, cy: 27 },
    end: { cx: 316, cy: 49 },
  },
  "loop-rtl": {
    primary:
      "M 316 5 C 316 27, 242 27, 210 27 C 188 27, 187 11, 195 11 C 203 11, 202 43, 180 43 C 148 43, 74 27, 74 49",
    secondary: null,
    starts: [{ cx: 316, cy: 5 }],
    mid: { cx: 195, cy: 27 },
    end: { cx: 74, cy: 49 },
  },
  converge: {
    primary: "M 92 5 C 92 26, 195 18, 195 34 L 195 49",
    secondary: "M 298 5 C 298 26, 195 18, 195 34 L 195 49",
    starts: [
      { cx: 92, cy: 5 },
      { cx: 298, cy: 5 },
    ],
    mid: { cx: 195, cy: 31 },
    end: { cx: 195, cy: 49 },
  },
  terminal: {
    primary: "M 112 5 C 112 26, 195 18, 195 34 L 195 49",
    secondary: "M 278 5 C 278 26, 195 18, 195 34 L 195 49",
    starts: [
      { cx: 112, cy: 5 },
      { cx: 278, cy: 5 },
    ],
    mid: { cx: 195, cy: 31 },
    end: { cx: 195, cy: 49 },
  },
} as const;

/**
 * Clean, Non-Overlapping Architectural Section & Card Connector.
 * Renders strictly in the dedicated gap between sections/cards (zero overlap on cards or Footer)
 * with a precision dotted blueprint track that fills 100% solid with glowing Studio Accent ink as you scroll.
 */
export const ScrollSectionConnector: React.FC<ScrollSectionConnectorProps> = ({
  direction = "ltr",
  variant = "s-curve",
  className = "",
}) => {
  const gradId = useId().replace(/:/g, "");
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  const deskPrimaryRef = useRef<SVGPathElement | null>(null);
  const deskSecondaryRef = useRef<SVGPathElement | null>(null);
  const deskHaloPrimaryRef = useRef<SVGPathElement | null>(null);
  const deskHaloSecondaryRef = useRef<SVGPathElement | null>(null);
  const deskMidRef = useRef<SVGGElement | null>(null);
  const deskEndRef = useRef<SVGGElement | null>(null);

  const mobPrimaryRef = useRef<SVGPathElement | null>(null);
  const mobSecondaryRef = useRef<SVGPathElement | null>(null);
  const mobHaloPrimaryRef = useRef<SVGPathElement | null>(null);
  const mobHaloSecondaryRef = useRef<SVGPathElement | null>(null);
  const mobMidRef = useRef<SVGGElement | null>(null);
  const mobEndRef = useRef<SVGGElement | null>(null);

  const geoKey =
    variant === "converge" || variant === "terminal"
      ? variant
      : (`${variant}-${direction}` as keyof typeof DESK_GEOMETRY);

  const desk = DESK_GEOMETRY[geoKey];
  const mob = MOB_GEOMETRY[geoKey];

  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const update = () => {
      const el = wrapperRef.current;
      if (!el) return;

      const progress = prefersReducedMotion ? 1 : computeConnectorProgress(el);
      const dashOffset = String(1 - progress);
      const midReached = progress >= 0.5;
      const endReached = progress >= 0.96;

      if (deskPrimaryRef.current) deskPrimaryRef.current.style.strokeDashoffset = dashOffset;
      if (deskHaloPrimaryRef.current) deskHaloPrimaryRef.current.style.strokeDashoffset = dashOffset;
      if (deskSecondaryRef.current) deskSecondaryRef.current.style.strokeDashoffset = dashOffset;
      if (deskHaloSecondaryRef.current) {
        deskHaloSecondaryRef.current.style.strokeDashoffset = dashOffset;
      }
      if (deskMidRef.current) deskMidRef.current.style.opacity = midReached ? "1" : "0.35";
      if (deskEndRef.current) deskEndRef.current.style.opacity = endReached ? "1" : "0.32";

      if (mobPrimaryRef.current) mobPrimaryRef.current.style.strokeDashoffset = dashOffset;
      if (mobHaloPrimaryRef.current) mobHaloPrimaryRef.current.style.strokeDashoffset = dashOffset;
      if (mobSecondaryRef.current) mobSecondaryRef.current.style.strokeDashoffset = dashOffset;
      if (mobHaloSecondaryRef.current) {
        mobHaloSecondaryRef.current.style.strokeDashoffset = dashOffset;
      }
      if (mobMidRef.current) mobMidRef.current.style.opacity = midReached ? "1" : "0.35";
      if (mobEndRef.current) mobEndRef.current.style.opacity = endReached ? "1" : "0.32";
    };

    update();
    return subscribeScrollBridge(update);
  }, []);

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      data-testid="scroll-section-connector"
      className={`pointer-events-none select-none relative z-[5] container mx-auto px-3.5 sm:px-6 max-w-6xl py-0.5 sm:py-1 ${className}`}
    >
      {/* ═══ DESKTOP ARCHITECTURAL CARD/SECTION CONNECTOR ═══ */}
      <svg
        viewBox="0 0 1120 68"
        fill="none"
        className="hidden sm:block w-full h-11 lg:h-12 overflow-visible"
      >
        <defs>
          <linearGradient
            id={`desk-conn-${gradId}`}
            x1={direction === "rtl" ? "100%" : "0%"}
            y1="0%"
            x2={direction === "rtl" ? "0%" : "100%"}
            y2="100%"
          >
            <stop offset="0%" stopColor="var(--p-accent-light)" />
            <stop offset="50%" stopColor="var(--p-accent)" />
            <stop offset="100%" stopColor="var(--p-accent-deep)" />
          </linearGradient>
        </defs>

        {/* Precision Dotted Blueprint Guide Track */}
        <path
          d={desk.primary}
          stroke="var(--p-accent)"
          strokeWidth="1.6"
          strokeDasharray="4 5"
          strokeLinecap="round"
          opacity={0.26}
        />
        {desk.secondary && (
          <path
            d={desk.secondary}
            stroke="var(--p-accent)"
            strokeWidth="1.6"
            strokeDasharray="4 5"
            strokeLinecap="round"
            opacity={0.26}
          />
        )}

        {/* Soft Vector Glow Halo (Zero GPU Filter!) */}
        <path
          ref={deskHaloPrimaryRef}
          d={desk.primary}
          pathLength={1}
          stroke="var(--p-accent)"
          strokeWidth="6.5"
          strokeLinecap="round"
          style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.14 }}
        />
        {desk.secondary && (
          <path
            ref={deskHaloSecondaryRef}
            d={desk.secondary}
            pathLength={1}
            stroke="var(--p-accent)"
            strokeWidth="6.5"
            strokeLinecap="round"
            style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.14 }}
          />
        )}

        {/* Solid Scroll-Drawn Accent Ink Line */}
        <path
          ref={deskPrimaryRef}
          d={desk.primary}
          pathLength={1}
          stroke={`url(#desk-conn-${gradId})`}
          strokeWidth="2.25"
          strokeLinecap="round"
          style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.92 }}
        />
        {desk.secondary && (
          <path
            ref={deskSecondaryRef}
            d={desk.secondary}
            pathLength={1}
            stroke={`url(#desk-conn-${gradId})`}
            strokeWidth="2.25"
            strokeLinecap="round"
            style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.92 }}
          />
        )}

        {/* Top Origin Port Sockets */}
        {desk.starts.map((pt, i) => (
          <g key={i}>
            <circle
              cx={pt.cx}
              cy={pt.cy}
              r="4.5"
              fill="var(--p-surface)"
              stroke="var(--p-accent)"
              strokeWidth="1.8"
            />
            <circle cx={pt.cx} cy={pt.cy} r="1.8" fill="var(--p-accent)" />
          </g>
        ))}

        {/* Midpoint Junction Node */}
        <g ref={deskMidRef} style={{ opacity: 0.35, transition: "opacity 0.22s ease" }}>
          <circle
            cx={desk.mid.cx}
            cy={desk.mid.cy}
            r="6"
            fill="var(--p-surface)"
            stroke="var(--p-accent)"
            strokeWidth="1.8"
          />
          <circle cx={desk.mid.cx} cy={desk.mid.cy} r="2.6" fill="var(--p-accent)" />
        </g>

        {/* Bottom Destination Port Socket */}
        <g ref={deskEndRef} style={{ opacity: 0.32, transition: "opacity 0.22s ease" }}>
          <circle
            cx={desk.end.cx}
            cy={desk.end.cy}
            r="4.8"
            fill="var(--p-surface)"
            stroke="var(--p-accent)"
            strokeWidth="1.9"
          />
          <circle cx={desk.end.cx} cy={desk.end.cy} r="2.3" fill="var(--p-accent)" />
        </g>
      </svg>

      {/* ═══ MOBILE ARCHITECTURAL CARD/SECTION CONNECTOR ═══ */}
      <svg
        viewBox="0 0 390 54"
        fill="none"
        className="sm:hidden w-full h-9 overflow-visible"
      >
        <defs>
          <linearGradient
            id={`mob-conn-${gradId}`}
            x1={direction === "rtl" ? "100%" : "0%"}
            y1="0%"
            x2={direction === "rtl" ? "0%" : "100%"}
            y2="100%"
          >
            <stop offset="0%" stopColor="var(--p-accent-light)" />
            <stop offset="50%" stopColor="var(--p-accent)" />
            <stop offset="100%" stopColor="var(--p-accent-deep)" />
          </linearGradient>
        </defs>

        <path
          d={mob.primary}
          stroke="var(--p-accent)"
          strokeWidth="1.5"
          strokeDasharray="3.5 4.5"
          strokeLinecap="round"
          opacity={0.28}
        />
        {mob.secondary && (
          <path
            d={mob.secondary}
            stroke="var(--p-accent)"
            strokeWidth="1.5"
            strokeDasharray="3.5 4.5"
            strokeLinecap="round"
            opacity={0.28}
          />
        )}

        <path
          ref={mobHaloPrimaryRef}
          d={mob.primary}
          pathLength={1}
          stroke="var(--p-accent)"
          strokeWidth="5.5"
          strokeLinecap="round"
          style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.15 }}
        />
        {mob.secondary && (
          <path
            ref={mobHaloSecondaryRef}
            d={mob.secondary}
            pathLength={1}
            stroke="var(--p-accent)"
            strokeWidth="5.5"
            strokeLinecap="round"
            style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.15 }}
          />
        )}

        <path
          ref={mobPrimaryRef}
          d={mob.primary}
          pathLength={1}
          stroke={`url(#mob-conn-${gradId})`}
          strokeWidth="2.1"
          strokeLinecap="round"
          style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.94 }}
        />
        {mob.secondary && (
          <path
            ref={mobSecondaryRef}
            d={mob.secondary}
            pathLength={1}
            stroke={`url(#mob-conn-${gradId})`}
            strokeWidth="2.1"
            strokeLinecap="round"
            style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.94 }}
          />
        )}

        {mob.starts.map((pt, i) => (
          <g key={i}>
            <circle
              cx={pt.cx}
              cy={pt.cy}
              r="3.8"
              fill="var(--p-surface)"
              stroke="var(--p-accent)"
              strokeWidth="1.6"
            />
            <circle cx={pt.cx} cy={pt.cy} r="1.5" fill="var(--p-accent)" />
          </g>
        ))}

        <g ref={mobMidRef} style={{ opacity: 0.35, transition: "opacity 0.22s ease" }}>
          <circle
            cx={mob.mid.cx}
            cy={mob.mid.cy}
            r="5"
            fill="var(--p-surface)"
            stroke="var(--p-accent)"
            strokeWidth="1.6"
          />
          <circle cx={mob.mid.cx} cy={mob.mid.cy} r="2.1" fill="var(--p-accent)" />
        </g>

        <g ref={mobEndRef} style={{ opacity: 0.32, transition: "opacity 0.22s ease" }}>
          <circle
            cx={mob.end.cx}
            cy={mob.end.cy}
            r="4"
            fill="var(--p-surface)"
            stroke="var(--p-accent)"
            strokeWidth="1.7"
          />
          <circle cx={mob.end.cx} cy={mob.end.cy} r="1.9" fill="var(--p-accent)" />
        </g>
      </svg>
    </div>
  );
};

/**
 * Card-to-Card Paired Connector for 2-Column Bento Grids (`grid-cols-1 lg:grid-cols-12`):
 * - Desktop (`lg`): Bridges the 20px horizontal gutter right between Left Card and Right Card
 *   with two port sockets + glowing accent link line (zero overlap on card content!).
 * - Mobile (`< lg`): Renders a compact vertical scroll-drawn card connector right in the gap
 *   between the stacked upper card and lower card!
 */
export const CardPairConnector: React.FC<{
  /** Percentage position from left where the desktop 2-column gutter sits (50 for 6/6, 41.67 for 5/7) */
  desktopSplitPct?: number;
  /** Hide mobile vertical stem when the second column is hidden on mobile (e.g. desktop-only inspector) */
  hideMobileStem?: boolean;
}> = ({ desktopSplitPct = 50, hideMobileStem = false }) => {
  const mobWrapperRef = useRef<HTMLDivElement | null>(null);
  const mobPathRef = useRef<SVGPathElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || hideMobileStem) return;
    const update = () => {
      const el = mobWrapperRef.current;
      if (!el || !mobPathRef.current) return;
      const p = computeConnectorProgress(el);
      mobPathRef.current.style.strokeDashoffset = String(1 - p);
    };
    update();
    return subscribeScrollBridge(update);
  }, [hideMobileStem]);

  return (
    <>
      {/* Desktop Horizontal Card-to-Card Gutter Bridge */}
      <div
        aria-hidden="true"
        data-testid="card-pair-connector-desktop"
        style={{ left: `${desktopSplitPct}%` }}
        className="hidden lg:flex pointer-events-none select-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 z-[12] items-center justify-center"
      >
        <svg width="28" height="24" viewBox="0 0 28 24" fill="none" className="overflow-visible">
          <line
            x1="3"
            y1="12"
            x2="25"
            y2="12"
            stroke="var(--p-accent)"
            strokeWidth="4.5"
            strokeLinecap="round"
            opacity={0.18}
          />
          <line
            x1="3"
            y1="12"
            x2="25"
            y2="12"
            stroke="var(--p-accent)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle
            cx="3"
            cy="12"
            r="3.8"
            fill="var(--p-surface)"
            stroke="var(--p-accent)"
            strokeWidth="1.8"
          />
          <circle cx="14" cy="12" r="2.3" fill="var(--p-accent)" />
          <circle
            cx="25"
            cy="12"
            r="3.8"
            fill="var(--p-surface)"
            stroke="var(--p-accent)"
            strokeWidth="1.8"
          />
        </svg>
      </div>

      {/* Mobile Stacked Card-to-Card Vertical Stem Bridge */}
      {!hideMobileStem && (
        <div
          ref={mobWrapperRef}
          aria-hidden="true"
          data-testid="card-pair-connector-mobile"
          className="lg:hidden col-span-1 pointer-events-none select-none flex items-center justify-center -my-1.5 py-0"
        >
          <svg width="120" height="26" viewBox="0 0 120 26" fill="none" className="overflow-visible">
            <path
              d="M 60 2 L 60 24"
              stroke="var(--p-accent)"
              strokeWidth="1.6"
              strokeDasharray="3 3.5"
              strokeLinecap="round"
              opacity={0.3}
            />
            <path
              ref={mobPathRef}
              d="M 60 2 L 60 24"
              pathLength={1}
              stroke="var(--p-accent)"
              strokeWidth="2.2"
              strokeLinecap="round"
              style={{ strokeDasharray: 1, strokeDashoffset: 0 }}
            />
            <circle
              cx="60"
              cy="3"
              r="3.2"
              fill="var(--p-surface)"
              stroke="var(--p-accent)"
              strokeWidth="1.6"
            />
            <circle
              cx="60"
              cy="23"
              r="3.2"
              fill="var(--p-surface)"
              stroke="var(--p-accent)"
              strokeWidth="1.6"
            />
          </svg>
        </div>
      )}
    </>
  );
};

export default ScrollSectionConnector;
