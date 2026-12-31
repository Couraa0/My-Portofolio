import React, { useEffect, useId, useRef } from "react";

interface ScrollSectionConnectorProps {
  /** Alternating flow direction so consecutive bridges stitch into one continuous zig-zag thread */
  direction?: "ltr" | "rtl";
  /** Optional variant with single vs double cursive loop */
  variant?: "loop" | "double-loop";
  className?: string;
}

type SubscriberFn = () => void;

const subscribers = new Set<SubscriberFn>();
let sharedRafId: number | null = null;
let listenersBound = false;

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
  }
  return () => {
    subscribers.delete(fn);
    if (subscribers.size === 0 && listenersBound && typeof window !== "undefined") {
      listenersBound = false;
      window.removeEventListener("scroll", notifyAllSubscribers);
      window.removeEventListener("resize", notifyAllSubscribers);
      if (sharedRafId !== null) {
        window.cancelAnimationFrame(sharedRafId);
        sharedRafId = null;
      }
    }
  };
}

// Desktop Widescreen Connected Cursive Bridge Paths (viewBox 0 0 1120 76)
const DESK_PATHS = {
  "ltr-loop":
    "M 148 2 C 148 38, 420 38, 538 38 C 584 38, 586 12, 560 12 C 534 12, 536 64, 584 64 C 698 64, 972 38, 972 74",
  "rtl-loop":
    "M 972 2 C 972 38, 700 38, 582 38 C 536 38, 534 12, 560 12 C 586 12, 584 64, 536 64 C 422 64, 148 38, 148 74",
  "ltr-double-loop":
    "M 132 2 C 132 36, 305 38, 368 38 C 404 38, 404 14, 382 14 C 360 14, 362 60, 408 58 C 504 54, 622 20, 718 18 C 760 18, 760 62, 738 62 C 716 62, 718 38, 758 38 C 836 38, 988 40, 988 74",
  "rtl-double-loop":
    "M 988 2 C 988 36, 815 38, 752 38 C 716 38, 716 14, 738 14 C 760 14, 758 60, 712 58 C 616 54, 498 20, 402 18 C 360 18, 360 62, 382 62 C 404 62, 402 38, 362 38 C 284 38, 132 40, 132 74",
} as const;

// Dedicated Mobile Portrait Connected Cursive Bridge Paths (viewBox 0 0 390 62)
// Bold, legible proportions tailored specifically for 360px-430px phone screens!
const MOB_PATHS = {
  "ltr-loop":
    "M 46 2 C 46 31, 142 31, 184 31 C 210 31, 210 10, 195 10 C 180 10, 180 52, 208 52 C 252 52, 344 31, 344 60",
  "rtl-loop":
    "M 344 2 C 344 31, 248 31, 206 31 C 180 31, 180 10, 195 10 C 210 10, 210 52, 182 52 C 138 52, 46 31, 46 60",
  "ltr-double-loop":
    "M 38 2 C 38 28, 102 30, 128 30 C 148 30, 148 11, 135 11 C 122 11, 124 48, 152 46 C 188 44, 204 16, 242 15 C 266 15, 266 50, 253 50 C 240 50, 242 31, 266 31 C 302 31, 352 34, 352 60",
  "rtl-double-loop":
    "M 352 2 C 352 28, 288 30, 262 30 C 242 30, 242 11, 255 11 C 268 11, 266 48, 238 46 C 202 44, 186 16, 148 15 C 124 15, 124 50, 137 50 C 150 50, 148 31, 124 31 C 88 31, 38 34, 38 60",
} as const;

/**
 * Interactive Scroll-Drawn Monoline Bridge connecting consecutive portfolio sections
 * on both Mobile and Desktop at 120fps (zero React state updates during scroll).
 */
export const ScrollSectionConnector: React.FC<ScrollSectionConnectorProps> = ({
  direction = "ltr",
  variant = "loop",
  className = "",
}) => {
  const gradId = useId().replace(/:/g, "");
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  const deskStrokeRef = useRef<SVGPathElement | null>(null);
  const deskHaloRef = useRef<SVGPathElement | null>(null);
  const deskStartRef = useRef<SVGCircleElement | null>(null);
  const deskMidRef = useRef<SVGGElement | null>(null);
  const deskEndRef = useRef<SVGCircleElement | null>(null);

  const mobStrokeRef = useRef<SVGPathElement | null>(null);
  const mobHaloRef = useRef<SVGPathElement | null>(null);
  const mobStartRef = useRef<SVGCircleElement | null>(null);
  const mobMidRef = useRef<SVGGElement | null>(null);
  const mobEndRef = useRef<SVGCircleElement | null>(null);

  const pathKey = `${direction}-${variant}` as keyof typeof DESK_PATHS;
  const deskD = DESK_PATHS[pathKey];
  const mobD = MOB_PATHS[pathKey];

  const deskStartX =
    variant === "double-loop"
      ? direction === "ltr"
        ? 132
        : 988
      : direction === "ltr"
        ? 148
        : 972;
  const deskEndX =
    variant === "double-loop"
      ? direction === "ltr"
        ? 988
        : 132
      : direction === "ltr"
        ? 972
        : 148;

  const mobStartX =
    variant === "double-loop"
      ? direction === "ltr"
        ? 38
        : 352
      : direction === "ltr"
        ? 46
        : 344;
  const mobEndX =
    variant === "double-loop"
      ? direction === "ltr"
        ? 352
        : 38
      : direction === "ltr"
        ? 344
        : 46;

  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const update = () => {
      const el = wrapperRef.current;
      if (!el) return;

      let progress = 1;
      if (!prefersReducedMotion) {
        const rect = el.getBoundingClientRect();
        const vh = Math.max(1, window.innerHeight);
        // Begins drawing as the connector enters the lower 90% of the viewport
        // and finishes smoothly by the time it reaches 36% from the top!
        const startY = vh * 0.9;
        const endY = vh * 0.36;
        const raw = (startY - rect.top) / Math.max(1, startY - endY);
        progress = Math.max(0, Math.min(1, raw));
      }

      const dashOffset = String(1 - progress);
      const startOpacity = progress > 0.03 ? "1" : "0.28";
      const midOpacity = progress >= 0.48 ? "1" : "0.18";
      const endOpacity = progress >= 0.94 ? "1" : "0.22";

      if (deskStrokeRef.current) deskStrokeRef.current.style.strokeDashoffset = dashOffset;
      if (deskHaloRef.current) deskHaloRef.current.style.strokeDashoffset = dashOffset;
      if (deskStartRef.current) deskStartRef.current.style.opacity = startOpacity;
      if (deskMidRef.current) deskMidRef.current.style.opacity = midOpacity;
      if (deskEndRef.current) deskEndRef.current.style.opacity = endOpacity;

      if (mobStrokeRef.current) mobStrokeRef.current.style.strokeDashoffset = dashOffset;
      if (mobHaloRef.current) mobHaloRef.current.style.strokeDashoffset = dashOffset;
      if (mobStartRef.current) mobStartRef.current.style.opacity = startOpacity;
      if (mobMidRef.current) mobMidRef.current.style.opacity = midOpacity;
      if (mobEndRef.current) mobEndRef.current.style.opacity = endOpacity;
    };

    update();
    return subscribeScrollBridge(update);
  }, []);

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      data-testid="scroll-section-connector"
      className={`pointer-events-none select-none relative z-[6] container mx-auto px-3.5 sm:px-6 max-w-6xl -my-1.5 sm:-my-3 ${className}`}
    >
      {/* ═══ DESKTOP SCROLL-DRAWN SECTION CONNECTOR BRIDGE ═══ */}
      <svg
        viewBox="0 0 1120 76"
        fill="none"
        className="hidden sm:block w-full h-12 lg:h-14 overflow-visible"
      >
        <defs>
          <linearGradient
            id={`desk-bridge-${gradId}`}
            x1={direction === "ltr" ? "0%" : "100%"}
            y1="0%"
            x2={direction === "ltr" ? "100%" : "0%"}
            y2="100%"
          >
            <stop offset="0%" stopColor="var(--p-accent-light)" />
            <stop offset="50%" stopColor="var(--p-accent)" />
            <stop offset="100%" stopColor="var(--p-accent-deep)" />
          </linearGradient>
        </defs>

        {/* Faint Unfilled Track Guide */}
        <path
          d={deskD}
          stroke="var(--p-accent)"
          strokeWidth="1.9"
          strokeLinecap="round"
          opacity={0.13}
        />

        {/* Soft Vector Glow Halo */}
        <path
          ref={deskHaloRef}
          d={deskD}
          pathLength={1}
          stroke="var(--p-accent)"
          strokeWidth="7"
          strokeLinecap="round"
          style={{
            strokeDasharray: 1,
            strokeDashoffset: 1,
            opacity: 0.16,
          }}
        />

        {/* Crisp Live Scroll-Drawn Connected Stroke */}
        <path
          ref={deskStrokeRef}
          d={deskD}
          pathLength={1}
          stroke={`url(#desk-bridge-${gradId})`}
          strokeWidth="2.35"
          strokeLinecap="round"
          style={{
            strokeDasharray: 1,
            strokeDashoffset: 1,
            opacity: 0.86,
          }}
        />

        {/* Start Socket Ring */}
        <circle
          ref={deskStartRef}
          cx={deskStartX}
          cy={3}
          r="4.2"
          fill="var(--p-surface)"
          stroke="var(--p-accent)"
          strokeWidth="2"
          style={{ opacity: 0.28, transition: "opacity 0.2s ease" }}
        />

        {/* Midpoint Cursive Loop Spark Node */}
        <g
          ref={deskMidRef}
          style={{ opacity: 0.18, transition: "opacity 0.24s ease" }}
        >
          <circle
            cx={560}
            cy={38}
            r="6.2"
            fill="var(--p-surface)"
            stroke="var(--p-accent)"
            strokeWidth="1.8"
          />
          <circle cx={560} cy={38} r="2.6" fill="var(--p-accent)" />
        </g>

        {/* End Socket Dot */}
        <circle
          ref={deskEndRef}
          cx={deskEndX}
          cy={73}
          r="4.2"
          fill="var(--p-accent)"
          style={{ opacity: 0.22, transition: "opacity 0.2s ease" }}
        />
      </svg>

      {/* ═══ MOBILE SCROLL-DRAWN SECTION CONNECTOR BRIDGE ═══ */}
      <svg
        viewBox="0 0 390 62"
        fill="none"
        className="sm:hidden w-full h-10 overflow-visible"
      >
        <defs>
          <linearGradient
            id={`mob-bridge-${gradId}`}
            x1={direction === "ltr" ? "0%" : "100%"}
            y1="0%"
            x2={direction === "ltr" ? "100%" : "0%"}
            y2="100%"
          >
            <stop offset="0%" stopColor="var(--p-accent-light)" />
            <stop offset="50%" stopColor="var(--p-accent)" />
            <stop offset="100%" stopColor="var(--p-accent-deep)" />
          </linearGradient>
        </defs>

        {/* Faint Mobile Track Guide */}
        <path
          d={mobD}
          stroke="var(--p-accent)"
          strokeWidth="1.8"
          strokeLinecap="round"
          opacity={0.14}
        />

        {/* Mobile Soft Vector Halo */}
        <path
          ref={mobHaloRef}
          d={mobD}
          pathLength={1}
          stroke="var(--p-accent)"
          strokeWidth="6"
          strokeLinecap="round"
          style={{
            strokeDasharray: 1,
            strokeDashoffset: 1,
            opacity: 0.17,
          }}
        />

        {/* Mobile Crisp Live Scroll-Drawn Stroke */}
        <path
          ref={mobStrokeRef}
          d={mobD}
          pathLength={1}
          stroke={`url(#mob-bridge-${gradId})`}
          strokeWidth="2.2"
          strokeLinecap="round"
          style={{
            strokeDasharray: 1,
            strokeDashoffset: 1,
            opacity: 0.88,
          }}
        />

        <circle
          ref={mobStartRef}
          cx={mobStartX}
          cy={3}
          r="3.6"
          fill="var(--p-surface)"
          stroke="var(--p-accent)"
          strokeWidth="1.8"
          style={{ opacity: 0.28, transition: "opacity 0.2s ease" }}
        />

        <g
          ref={mobMidRef}
          style={{ opacity: 0.18, transition: "opacity 0.24s ease" }}
        >
          <circle
            cx={195}
            cy={31}
            r="5.2"
            fill="var(--p-surface)"
            stroke="var(--p-accent)"
            strokeWidth="1.6"
          />
          <circle cx={195} cy={31} r="2.2" fill="var(--p-accent)" />
        </g>

        <circle
          ref={mobEndRef}
          cx={mobEndX}
          cy={59}
          r="3.6"
          fill="var(--p-accent)"
          style={{ opacity: 0.22, transition: "opacity 0.2s ease" }}
        />
      </svg>
    </div>
  );
};

export default ScrollSectionConnector;
