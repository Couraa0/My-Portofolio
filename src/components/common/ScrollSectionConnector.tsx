import React, { useEffect, useId, useRef } from "react";

export type ConnectorVariant = "s-curve" | "loop" | "converge" | "terminal";

interface ScrollSectionConnectorProps {
  /** Flow direction for s-curve and loop (double-wave) variants */
  direction?: "ltr" | "rtl";
  /**
   * Non-overlapping curved connector geometry:
   * - "s-curve": Single smooth wide Bezier S-curve connecting upper card -> lower card
   * - "loop": Expressive monotonic double-wave abstract curve (zero self-intersection!)
   * - "converge": Clean symmetric Y-merge from 2 upper cards into 1 center junction & lower stem
   * - "terminal": Clean symmetric Y-merge docking into the Footer top port (100% full at bottom)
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
 * reaches 100% full (progress = 1) when scrolled to the bottom of the page.
 */
function computeConnectorProgress(el: HTMLElement): number {
  const rect = el.getBoundingClientRect();
  const vh = Math.max(1, window.innerHeight);
  const docEl = document.documentElement;
  const scrollTop = window.scrollY || docEl.scrollTop || 0;
  const maxScroll = Math.max(0, docEl.scrollHeight - vh);

  const startY = vh * 0.94;
  const endY = vh * 0.54;
  let progress = (startY - rect.top) / Math.max(1, startY - endY);

  const remaining = Math.max(0, maxScroll - scrollTop);
  if (maxScroll <= 4) {
    progress = 1;
  } else if (remaining <= 260 && rect.top <= vh * 1.08) {
    const t = Math.max(0, Math.min(1, 1 - Math.max(0, remaining - 2) / 258));
    const smoothBottom = t * t * (3 - 2 * t);
    progress = Math.max(progress, smoothBottom);
  }

  return Math.max(0, Math.min(1, progress));
}

interface Point2D {
  cx: number;
  cy: number;
}

interface CleanCurveGeometry {
  /** Primary smooth monoline curve (never crosses branch!) */
  primary: string;
  /** Optional symmetric branch for Y-merge variants (converge/terminal) meeting at mid ring without crossing */
  branch: string | null;
  starts: Point2D[];
  knots: Point2D[];
  mid: Point2D;
  end: Point2D;
}

// ── DESKTOP CLEAN NON-OVERLAPPING CURVED BRIDGES (viewBox 0 0 1120 80) ──
// Zero crossing lines! Every curve flows monotonically in its own dedicated space.
const DESK_GEOMETRY: Record<string, CleanCurveGeometry> = {
  "s-curve-ltr": {
    primary: "M 250 6 C 250 42, 420 40, 560 40 C 700 40, 870 38, 870 74",
    branch: null,
    starts: [{ cx: 250, cy: 6 }],
    knots: [],
    mid: { cx: 560, cy: 40 },
    end: { cx: 870, cy: 74 },
  },
  "s-curve-rtl": {
    primary: "M 870 6 C 870 42, 700 40, 560 40 C 420 40, 250 38, 250 74",
    branch: null,
    starts: [{ cx: 870, cy: 6 }],
    knots: [],
    mid: { cx: 560, cy: 40 },
    end: { cx: 250, cy: 74 },
  },
  // Expressive abstract double-wave spline: x advances strictly 220 -> 560 -> 900 (mathematically 0 self-overlap!)
  "loop-ltr": {
    primary: "M 220 6 C 220 60, 390 12, 560 40 C 730 68, 900 20, 900 74",
    branch: null,
    starts: [{ cx: 220, cy: 6 }],
    knots: [
      { cx: 388, cy: 33 },
      { cx: 732, cy: 47 },
    ],
    mid: { cx: 560, cy: 40 },
    end: { cx: 900, cy: 74 },
  },
  "loop-rtl": {
    primary: "M 900 6 C 900 60, 730 12, 560 40 C 390 68, 220 20, 220 74",
    branch: null,
    starts: [{ cx: 900, cy: 6 }],
    knots: [
      { cx: 732, cy: 33 },
      { cx: 388, cy: 47 },
    ],
    mid: { cx: 560, cy: 40 },
    end: { cx: 220, cy: 74 },
  },
  // Symmetric Y-merge: Left & Right card curves meet cleanly at center hub (560, 50) without crossing!
  converge: {
    primary: "M 260 6 C 260 42, 470 28, 560 50 L 560 74",
    branch: "M 860 6 C 860 42, 650 28, 560 50",
    starts: [
      { cx: 260, cy: 6 },
      { cx: 860, cy: 6 },
    ],
    knots: [],
    mid: { cx: 560, cy: 50 },
    end: { cx: 560, cy: 74 },
  },
  terminal: {
    primary: "M 360 6 C 360 42, 495 30, 560 50 L 560 74",
    branch: "M 760 6 C 760 42, 625 30, 560 50",
    starts: [
      { cx: 360, cy: 6 },
      { cx: 760, cy: 6 },
    ],
    knots: [],
    mid: { cx: 560, cy: 50 },
    end: { cx: 560, cy: 74 },
  },
};

// ── MOBILE CLEAN NON-OVERLAPPING CURVED BRIDGES (viewBox 0 0 390 64) ──
// Tailored portrait proportions for 360px-430px smartphones — zero crossing lines!
const MOB_GEOMETRY: Record<string, CleanCurveGeometry> = {
  "s-curve-ltr": {
    primary: "M 74 5 C 74 34, 138 32, 195 32 C 252 32, 316 30, 316 59",
    branch: null,
    starts: [{ cx: 74, cy: 5 }],
    knots: [],
    mid: { cx: 195, cy: 32 },
    end: { cx: 316, cy: 59 },
  },
  "s-curve-rtl": {
    primary: "M 316 5 C 316 34, 252 32, 195 32 C 138 32, 74 30, 74 59",
    branch: null,
    starts: [{ cx: 316, cy: 5 }],
    knots: [],
    mid: { cx: 195, cy: 32 },
    end: { cx: 74, cy: 59 },
  },
  "loop-ltr": {
    primary: "M 64 5 C 64 48, 134 10, 195 32 C 256 54, 326 16, 326 59",
    branch: null,
    starts: [{ cx: 64, cy: 5 }],
    knots: [
      { cx: 130, cy: 27 },
      { cx: 260, cy: 37 },
    ],
    mid: { cx: 195, cy: 32 },
    end: { cx: 326, cy: 59 },
  },
  "loop-rtl": {
    primary: "M 326 5 C 326 48, 256 10, 195 32 C 134 54, 64 16, 64 59",
    branch: null,
    starts: [{ cx: 326, cy: 5 }],
    knots: [
      { cx: 260, cy: 27 },
      { cx: 130, cy: 37 },
    ],
    mid: { cx: 195, cy: 32 },
    end: { cx: 64, cy: 59 },
  },
  converge: {
    primary: "M 86 5 C 86 34, 162 22, 195 40 L 195 59",
    branch: "M 304 5 C 304 34, 228 22, 195 40",
    starts: [
      { cx: 86, cy: 5 },
      { cx: 304, cy: 5 },
    ],
    knots: [],
    mid: { cx: 195, cy: 40 },
    end: { cx: 195, cy: 59 },
  },
  terminal: {
    primary: "M 106 5 C 106 34, 168 24, 195 40 L 195 59",
    branch: "M 284 5 C 284 34, 222 24, 195 40",
    starts: [
      { cx: 106, cy: 5 },
      { cx: 284, cy: 5 },
    ],
    knots: [],
    mid: { cx: 195, cy: 40 },
    end: { cx: 195, cy: 59 },
  },
};

/**
 * Clean Non-Overlapping Curved Inter-Section & Card Connector (`ScrollSectionConnector`).
 * Uses a single sweeping monoline curve (or clean non-crossing Y-merge) strictly inside
 * its dedicated gap between sections — zero stacked or intersecting lines!
 */
export const ScrollSectionConnector: React.FC<ScrollSectionConnectorProps> = ({
  direction = "ltr",
  variant = "s-curve",
  className = "",
}) => {
  const gradId = useId().replace(/:/g, "");
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  const deskPrimaryRef = useRef<SVGPathElement | null>(null);
  const deskBranchRef = useRef<SVGPathElement | null>(null);
  const deskHaloPrimaryRef = useRef<SVGPathElement | null>(null);
  const deskHaloBranchRef = useRef<SVGPathElement | null>(null);
  const deskMidRef = useRef<SVGGElement | null>(null);
  const deskEndRef = useRef<SVGGElement | null>(null);

  const mobPrimaryRef = useRef<SVGPathElement | null>(null);
  const mobBranchRef = useRef<SVGPathElement | null>(null);
  const mobHaloPrimaryRef = useRef<SVGPathElement | null>(null);
  const mobHaloBranchRef = useRef<SVGPathElement | null>(null);
  const mobMidRef = useRef<SVGGElement | null>(null);
  const mobEndRef = useRef<SVGGElement | null>(null);

  const geoKey =
    variant === "converge" || variant === "terminal"
      ? variant
      : `${variant}-${direction}`;

  const desk = DESK_GEOMETRY[geoKey] || DESK_GEOMETRY["s-curve-ltr"];
  const mob = MOB_GEOMETRY[geoKey] || MOB_GEOMETRY["s-curve-ltr"];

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
      const endReached = progress >= 0.94;

      if (deskPrimaryRef.current) deskPrimaryRef.current.style.strokeDashoffset = dashOffset;
      if (deskHaloPrimaryRef.current) {
        deskHaloPrimaryRef.current.style.strokeDashoffset = dashOffset;
      }
      if (deskBranchRef.current) deskBranchRef.current.style.strokeDashoffset = dashOffset;
      if (deskHaloBranchRef.current) {
        deskHaloBranchRef.current.style.strokeDashoffset = dashOffset;
      }
      if (deskMidRef.current) deskMidRef.current.style.opacity = midReached ? "1" : "0.38";
      if (deskEndRef.current) deskEndRef.current.style.opacity = endReached ? "1" : "0.34";

      if (mobPrimaryRef.current) mobPrimaryRef.current.style.strokeDashoffset = dashOffset;
      if (mobHaloPrimaryRef.current) mobHaloPrimaryRef.current.style.strokeDashoffset = dashOffset;
      if (mobBranchRef.current) mobBranchRef.current.style.strokeDashoffset = dashOffset;
      if (mobHaloBranchRef.current) {
        mobHaloBranchRef.current.style.strokeDashoffset = dashOffset;
      }
      if (mobMidRef.current) mobMidRef.current.style.opacity = midReached ? "1" : "0.38";
      if (mobEndRef.current) mobEndRef.current.style.opacity = endReached ? "1" : "0.34";
    };

    update();
    return subscribeScrollBridge(update);
  }, []);

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      data-testid="scroll-section-connector"
      className={`pointer-events-none select-none relative z-[4] container mx-auto px-3.5 sm:px-6 max-w-6xl py-0.5 sm:py-1 ${className}`}
    >
      {/* ═══ DESKTOP CLEAN CURVED CONNECTOR ═══ */}
      <svg
        viewBox="0 0 1120 80"
        fill="none"
        className="hidden sm:block w-full h-14 lg:h-16 overflow-visible"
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

        {/* Smooth Whisper Guide Track (Zero Dashed Clutter!) */}
        <path
          d={desk.primary}
          stroke="var(--p-accent)"
          strokeWidth="1.7"
          strokeLinecap="round"
          opacity={0.14}
        />
        {desk.branch && (
          <path
            d={desk.branch}
            stroke="var(--p-accent)"
            strokeWidth="1.7"
            strokeLinecap="round"
            opacity={0.14}
          />
        )}

        {/* Soft Vector Glow Halo */}
        <path
          ref={deskHaloPrimaryRef}
          d={desk.primary}
          pathLength={1}
          stroke="var(--p-accent)"
          strokeWidth="6.5"
          strokeLinecap="round"
          style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.13 }}
        />
        {desk.branch && (
          <path
            ref={deskHaloBranchRef}
            d={desk.branch}
            pathLength={1}
            stroke="var(--p-accent)"
            strokeWidth="6.5"
            strokeLinecap="round"
            style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.13 }}
          />
        )}

        {/* Primary Non-Overlapping Monoline Curve */}
        <path
          ref={deskPrimaryRef}
          d={desk.primary}
          pathLength={1}
          stroke={`url(#desk-conn-${gradId})`}
          strokeWidth="2.35"
          strokeLinecap="round"
          style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.92 }}
        />
        {desk.branch && (
          <path
            ref={deskBranchRef}
            d={desk.branch}
            pathLength={1}
            stroke={`url(#desk-conn-${gradId})`}
            strokeWidth="2.35"
            strokeLinecap="round"
            style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.92 }}
          />
        )}

        {/* Top Card Origin Sockets */}
        {desk.starts.map((pt, i) => (
          <g key={`s-${i}`}>
            <circle
              cx={pt.cx}
              cy={pt.cy}
              r="4.6"
              fill="var(--p-surface)"
              stroke="var(--p-accent)"
              strokeWidth="1.8"
            />
            <circle cx={pt.cx} cy={pt.cy} r="1.9" fill="var(--p-accent)" />
          </g>
        ))}

        {/* Inflection Accent Nodes + Center Concentric Hub */}
        <g ref={deskMidRef} style={{ opacity: 0.38, transition: "opacity 0.22s ease" }}>
          {desk.knots.map((k, i) => (
            <circle
              key={`k-${i}`}
              cx={k.cx}
              cy={k.cy}
              r="3.4"
              fill="var(--p-surface)"
              stroke="var(--p-accent)"
              strokeWidth="1.6"
            />
          ))}
          <circle
            cx={desk.mid.cx}
            cy={desk.mid.cy}
            r="5.8"
            fill="var(--p-surface)"
            stroke="var(--p-accent)"
            strokeWidth="1.9"
          />
          <circle cx={desk.mid.cx} cy={desk.mid.cy} r="2.4" fill="var(--p-accent)" />
        </g>

        {/* Bottom Card Destination Socket */}
        <g ref={deskEndRef} style={{ opacity: 0.34, transition: "opacity 0.22s ease" }}>
          <circle
            cx={desk.end.cx}
            cy={desk.end.cy}
            r="4.8"
            fill="var(--p-surface)"
            stroke="var(--p-accent)"
            strokeWidth="1.9"
          />
          <circle cx={desk.end.cx} cy={desk.end.cy} r="2.1" fill="var(--p-accent)" />
        </g>
      </svg>

      {/* ═══ MOBILE CLEAN CURVED CONNECTOR ═══ */}
      <svg
        viewBox="0 0 390 64"
        fill="none"
        className="sm:hidden w-full h-11 overflow-visible"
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
          strokeLinecap="round"
          opacity={0.15}
        />
        {mob.branch && (
          <path
            d={mob.branch}
            stroke="var(--p-accent)"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity={0.15}
          />
        )}

        <path
          ref={mobHaloPrimaryRef}
          d={mob.primary}
          pathLength={1}
          stroke="var(--p-accent)"
          strokeWidth="5.5"
          strokeLinecap="round"
          style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.14 }}
        />
        {mob.branch && (
          <path
            ref={mobHaloBranchRef}
            d={mob.branch}
            pathLength={1}
            stroke="var(--p-accent)"
            strokeWidth="5.5"
            strokeLinecap="round"
            style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.14 }}
          />
        )}

        <path
          ref={mobPrimaryRef}
          d={mob.primary}
          pathLength={1}
          stroke={`url(#mob-conn-${gradId})`}
          strokeWidth="2.15"
          strokeLinecap="round"
          style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.94 }}
        />
        {mob.branch && (
          <path
            ref={mobBranchRef}
            d={mob.branch}
            pathLength={1}
            stroke={`url(#mob-conn-${gradId})`}
            strokeWidth="2.15"
            strokeLinecap="round"
            style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.94 }}
          />
        )}

        {mob.starts.map((pt, i) => (
          <g key={`ms-${i}`}>
            <circle
              cx={pt.cx}
              cy={pt.cy}
              r="3.8"
              fill="var(--p-surface)"
              stroke="var(--p-accent)"
              strokeWidth="1.6"
            />
            <circle cx={pt.cx} cy={pt.cy} r="1.6" fill="var(--p-accent)" />
          </g>
        ))}

        <g ref={mobMidRef} style={{ opacity: 0.38, transition: "opacity 0.22s ease" }}>
          {mob.knots.map((k, i) => (
            <circle
              key={`mk-${i}`}
              cx={k.cx}
              cy={k.cy}
              r="2.8"
              fill="var(--p-surface)"
              stroke="var(--p-accent)"
              strokeWidth="1.4"
            />
          ))}
          <circle
            cx={mob.mid.cx}
            cy={mob.mid.cy}
            r="4.8"
            fill="var(--p-surface)"
            stroke="var(--p-accent)"
            strokeWidth="1.7"
          />
          <circle cx={mob.mid.cx} cy={mob.mid.cy} r="2" fill="var(--p-accent)" />
        </g>

        <g ref={mobEndRef} style={{ opacity: 0.34, transition: "opacity 0.22s ease" }}>
          <circle
            cx={mob.end.cx}
            cy={mob.end.cy}
            r="4"
            fill="var(--p-surface)"
            stroke="var(--p-accent)"
            strokeWidth="1.7"
          />
          <circle cx={mob.end.cx} cy={mob.end.cy} r="1.8" fill="var(--p-accent)" />
        </g>
      </svg>
    </div>
  );
};

/**
 * Clean Single-Curve Card-to-Card Paired Connector for 2-Column Bento Grids:
 * - Desktop (`lg`): Single graceful diagonal S-curve coupler bridging Left Card -> Right Card
 *   across the 20px gutter (zero stacked lines!).
 * - Mobile (`< lg`): Single smooth S-curve wave bridge right between the stacked cards!
 */
export const CardPairConnector: React.FC<{
  /** Percentage position from left where the desktop 2-column gutter sits (50 for 6/6, 41.67 for 5/7) */
  desktopSplitPct?: number;
  /** Optional CSS calc() expression for fixed-pixel desktop column splits (e.g. "calc(310px + 0.625rem)") */
  desktopLeftCalc?: string;
  /** Hide mobile vertical stem when the second column is hidden on mobile (e.g. desktop-only inspector) */
  hideMobileStem?: boolean;
}> = ({ desktopSplitPct = 50, desktopLeftCalc, hideMobileStem = false }) => {
  const gradId = useId().replace(/:/g, "");
  const mobWrapperRef = useRef<HTMLDivElement | null>(null);
  const mobPrimaryRef = useRef<SVGPathElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || hideMobileStem) return;
    const update = () => {
      const el = mobWrapperRef.current;
      if (!el || !mobPrimaryRef.current) return;
      const p = computeConnectorProgress(el);
      mobPrimaryRef.current.style.strokeDashoffset = String(1 - p);
    };
    update();
    return subscribeScrollBridge(update);
  }, [hideMobileStem]);

  return (
    <>
      {/* Desktop Single Curved S-Coupler Bridging Left Card <-> Right Card */}
      <div
        aria-hidden="true"
        data-testid="card-pair-connector-desktop"
        style={{ left: desktopLeftCalc || `${desktopSplitPct}%` }}
        className="hidden lg:flex pointer-events-none select-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 z-[12] items-center justify-center"
      >
        <svg width="28" height="60" viewBox="0 0 28 60" fill="none" className="overflow-visible">
          <path
            d="M 4 12 C 14 12, 14 48, 24 48"
            stroke="var(--p-accent)"
            strokeWidth="4.8"
            strokeLinecap="round"
            opacity={0.15}
          />
          <path
            d="M 4 12 C 14 12, 14 48, 24 48"
            stroke="var(--p-accent)"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <circle
            cx="4"
            cy="12"
            r="3.6"
            fill="var(--p-surface)"
            stroke="var(--p-accent)"
            strokeWidth="1.7"
          />
          <circle cx="4" cy="12" r="1.5" fill="var(--p-accent)" />
          <circle
            cx="14"
            cy="30"
            r="3.8"
            fill="var(--p-surface)"
            stroke="var(--p-accent)"
            strokeWidth="1.6"
          />
          <circle cx="14" cy="30" r="1.6" fill="var(--p-accent)" />
          <circle
            cx="24"
            cy="48"
            r="3.6"
            fill="var(--p-surface)"
            stroke="var(--p-accent)"
            strokeWidth="1.7"
          />
          <circle cx="24" cy="48" r="1.5" fill="var(--p-accent)" />
        </svg>
      </div>

      {/* Mobile Stacked Card-to-Card Single Smooth Curved Bridge */}
      {!hideMobileStem && (
        <div
          ref={mobWrapperRef}
          aria-hidden="true"
          data-testid="card-pair-connector-mobile"
          className="lg:hidden col-span-1 pointer-events-none select-none flex items-center justify-center -my-1 py-0 relative z-[4]"
        >
          <svg
            viewBox="0 0 320 38"
            fill="none"
            className="w-full max-w-[300px] h-8 overflow-visible"
          >
            <defs>
              <linearGradient id={`cp-mob-${gradId}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--p-accent-light)" />
                <stop offset="50%" stopColor="var(--p-accent)" />
                <stop offset="100%" stopColor="var(--p-accent-deep)" />
              </linearGradient>
            </defs>

            <path
              d="M 104 4 C 104 19, 216 19, 216 34"
              stroke="var(--p-accent)"
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity={0.16}
            />
            <path
              ref={mobPrimaryRef}
              d="M 104 4 C 104 19, 216 19, 216 34"
              pathLength={1}
              stroke={`url(#cp-mob-${gradId})`}
              strokeWidth="2.15"
              strokeLinecap="round"
              style={{ strokeDasharray: 1, strokeDashoffset: 0, opacity: 0.94 }}
            />

            <circle
              cx="104"
              cy="4"
              r="3.5"
              fill="var(--p-surface)"
              stroke="var(--p-accent)"
              strokeWidth="1.6"
            />
            <circle cx="104" cy="4" r="1.4" fill="var(--p-accent)" />
            <circle
              cx="160"
              cy="19"
              r="4"
              fill="var(--p-surface)"
              stroke="var(--p-accent)"
              strokeWidth="1.6"
            />
            <circle cx="160" cy="19" r="1.6" fill="var(--p-accent)" />
            <circle
              cx="216"
              cy="34"
              r="3.5"
              fill="var(--p-surface)"
              stroke="var(--p-accent)"
              strokeWidth="1.6"
            />
            <circle cx="216" cy="34" r="1.4" fill="var(--p-accent)" />
          </svg>
        </div>
      )}
    </>
  );
};

export default ScrollSectionConnector;
