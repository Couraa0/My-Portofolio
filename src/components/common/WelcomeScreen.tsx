import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { preloadHomeContent } from "@/lib/homePreloader";

interface WelcomeScreenProps {
  /** Whether external boot checks (e.g. maintenance gate) are still loading */
  bootLoading?: boolean;
  /** Fired right after the calligraphy stroke finishes so the underlying page mounts while static */
  onStrokeComplete?: () => void;
  /** Invoked when both the welcome calligraphy and Home content preload complete (or user skips) */
  onComplete: () => void;
}

/**
 * Visually-verified 6-segment MacBook "hello"-style continuous monoline cursive
 * SVG paths spelling "welcome" — driven 100% by native CSS `@keyframes` (`pathLength="1"`)
 * with zero SVG Gaussian blur filters and zero JS frame loops for locked 60/120fps playback.
 */
const WELCOME_CURSIVE_STROKES: Array<{
  d: string;
  duration: number;
  delay: number;
  easing: string;
}> = [
  {
    d: [
      "M 38 140",
      "C 64 142, 88 112, 106 86",
      "C 96 118, 98 152, 118 152",
      "C 136 152, 147 118, 152 90",
      "C 146 120, 150 152, 170 152",
      "C 190 152, 202 114, 197 88",
      "C 194 81, 189 87, 194 97",
      "C 201 110, 220 114, 238 111",
      "C 260 107, 275 97, 269 87",
      "C 263 77, 237 82, 231 114",
      "C 226 141, 242 153, 264 152",
      "C 294 150, 332 92, 346 42",
      "C 351 24, 338 19, 326 28",
      "C 311 39, 302 102, 307 136",
      "C 310 150, 321 153, 336 152",
      "C 356 150, 370 90, 396 87",
      "C 404 87, 409 91, 410 96",
    ].join(" "),
    duration: 0.86,
    delay: 0.08,
    easing: "cubic-bezier(0.28, 0.08, 0.25, 1)",
  },
  {
    d: [
      "M 410 95",
      "C 403 83, 375 84, 367 114",
      "C 359 142, 377 153, 399 152",
      "C 419 151, 430 132, 438 112",
    ].join(" "),
    duration: 0.19,
    delay: 0.93,
    easing: "linear",
  },
  {
    d: [
      "M 438 112",
      "C 445 90, 463 84, 477 88",
      "C 493 93, 497 118, 488 137",
      "C 479 154, 454 155, 442 140",
      "C 432 128, 434 118, 438 112",
    ].join(" "),
    duration: 0.2,
    delay: 1.11,
    easing: "linear",
  },
  {
    d: [
      "M 487 97",
      "C 496 105, 512 101, 524 88",
      "C 520 112, 515 136, 514 152",
    ].join(" "),
    duration: 0.13,
    delay: 1.3,
    easing: "linear",
  },
  {
    d: [
      "M 516 142",
      "C 525 100, 543 86, 559 88",
      "C 573 90, 570 126, 566 152",
    ].join(" "),
    duration: 0.14,
    delay: 1.42,
    easing: "linear",
  },
  {
    d: [
      "M 568 142",
      "C 577 100, 595 86, 611 88",
      "C 625 90, 620 134, 624 147",
      "C 627 154, 642 152, 656 130",
      "C 664 118, 671 113, 682 111",
      "C 703 106, 716 96, 710 87",
      "C 704 77, 678 82, 672 114",
      "C 667 142, 685 154, 712 151",
      "C 734 149, 752 138, 764 126",
    ].join(" "),
    duration: 0.3,
    delay: 1.55,
    easing: "cubic-bezier(0.16, 0.84, 0.32, 1)",
  },
];

interface ConnectedRibbonSpec {
  d: string;
  duration: number;
  delay: number;
  stroke: string;
  width: number;
  opacity: number;
  withHalo?: boolean;
}

/**
 * Rich Desktop Widescreen Continuous Connected-Line Tapestry (viewBox 0 0 1440 900).
 * Sweeps from all four edges with Apple/Threads cursive loops framing the central calligraphy.
 */
const DESKTOP_CONNECTED_RIBBONS: ConnectedRibbonSpec[] = [
  // 1. Grand Top-Left -> Upper Crown Loop -> Bottom-Right Sweeping Ribbon
  {
    d: "M -60 175 C 95 155, 225 48, 286 112 C 330 158, 232 224, 198 164 C 160 98, 415 58, 690 128 C 965 198, 1180 62, 1262 138 C 1326 198, 1228 286, 1186 220 C 1142 150, 1345 275, 1510 230",
    duration: 1.75,
    delay: 0.02,
    stroke: "url(#welcome-thread-accent)",
    width: 2.35,
    opacity: 0.38,
    withHalo: true,
  },
  // 2. Counter-Flowing Bottom-Left -> Double Cursive Loop -> Upper-Right Ribbon
  {
    d: "M -70 742 C 92 710, 238 598, 284 672 C 318 726, 222 778, 196 716 C 168 648, 452 624, 738 712 C 1010 795, 1192 642, 1268 706 C 1324 754, 1244 824, 1206 768 C 1168 712, 1362 678, 1515 735",
    duration: 1.82,
    delay: 0.1,
    stroke: "url(#welcome-thread-accent)",
    width: 2.25,
    opacity: 0.34,
    withHalo: true,
  },
  // 3. Left Margin Vertical Infinity Thread (Connects Upper & Lower Ribbons)
  {
    d: "M 132 -40 C 82 95, 214 218, 146 312 C 96 382, 42 322, 98 276 C 162 224, 242 428, 136 558 C 62 648, 188 785, 124 945",
    duration: 1.68,
    delay: 0.16,
    stroke: "url(#welcome-thread-dual)",
    width: 1.85,
    opacity: 0.28,
  },
  // 4. Right Margin Vertical Infinity Thread
  {
    d: "M 1318 -35 C 1368 110, 1236 226, 1304 324 C 1354 396, 1406 334, 1348 286 C 1284 232, 1206 436, 1312 572 C 1384 664, 1264 790, 1328 945",
    duration: 1.72,
    delay: 0.2,
    stroke: "url(#welcome-thread-dual)",
    width: 1.85,
    opacity: 0.28,
  },
  // 5. Mid-Canvas Diagonal Silk Thread Weaving Behind "welcome"
  {
    d: "M -50 510 C 180 455, 310 290, 245 242 C 192 204, 152 288, 224 336 C 325 404, 560 540, 775 438 C 985 338, 1142 198, 1212 262 C 1266 312, 1185 385, 1154 328 C 1120 266, 1315 385, 1500 352",
    duration: 1.88,
    delay: 0.06,
    stroke: "var(--p-accent)",
    width: 1.65,
    opacity: 0.2,
  },
  // 6. Fine Obsidian Architectural Hairline Counter-Arc
  {
    d: "M -40 365 C 210 315, 420 565, 720 485 C 1020 405, 1190 585, 1490 520",
    duration: 1.65,
    delay: 0.24,
    stroke: "#141417",
    width: 1.25,
    opacity: 0.11,
  },
];

const DESKTOP_CONNECTED_NODES: Array<{ cx: number; cy: number; delay: number }> = [
  { cx: 242, cy: 132, delay: 0.45 },
  { cx: 146, cy: 312, delay: 0.62 },
  { cx: 690, cy: 128, delay: 0.78 },
  { cx: 1225, cy: 176, delay: 1.05 },
  { cx: 1304, cy: 324, delay: 1.18 },
  { cx: 242, cy: 694, delay: 0.58 },
  { cx: 738, cy: 712, delay: 0.96 },
  { cx: 1252, cy: 736, delay: 1.38 },
];

/**
 * Dedicated Tall-Portrait Mobile Continuous Connected-Line Tapestry (viewBox 0 0 400 860).
 * Fills upper sky, side gutters, and lower stage on 9:19.5 smartphones cleanly.
 */
const MOBILE_CONNECTED_RIBBONS: ConnectedRibbonSpec[] = [
  // 1. Upper Sky Crown Cursive Loop Ribbon
  {
    d: "M -24 118 C 52 96, 128 38, 162 84 C 188 118, 124 156, 106 114 C 86 68, 224 52, 294 112 C 344 154, 286 196, 268 152 C 250 108, 348 132, 426 106",
    duration: 1.62,
    delay: 0.03,
    stroke: "url(#welcome-thread-accent-mob)",
    width: 2.2,
    opacity: 0.4,
    withHalo: true,
  },
  // 2. Upper-Mid Diagonal Swirl Above "welcome"
  {
    d: "M -20 248 C 68 214, 152 286, 224 236 C 282 196, 336 212, 318 256 C 302 294, 258 264, 286 232 C 314 198, 372 234, 422 218",
    duration: 1.56,
    delay: 0.12,
    stroke: "url(#welcome-thread-dual-mob)",
    width: 1.75,
    opacity: 0.28,
  },
  // 3. Lower-Mid Diagonal Swirl Below "to Rakha's Portfolio."
  {
    d: "M 422 588 C 334 562, 248 632, 174 584 C 116 546, 62 566, 82 608 C 98 644, 142 612, 114 580 C 84 548, 28 584, -22 568",
    duration: 1.6,
    delay: 0.16,
    stroke: "url(#welcome-thread-dual-mob)",
    width: 1.75,
    opacity: 0.28,
  },
  // 4. Lower Stage Signature Double-Loop Ribbon
  {
    d: "M -24 726 C 58 698, 124 646, 156 692 C 180 726, 118 764, 102 724 C 84 680, 226 668, 298 726 C 346 764, 292 802, 274 762 C 256 722, 352 742, 426 716",
    duration: 1.7,
    delay: 0.08,
    stroke: "url(#welcome-thread-accent-mob)",
    width: 2.2,
    opacity: 0.38,
    withHalo: true,
  },
  // 5. Left & Right Rail Connecting Continuous Thread
  {
    d: "M 28 -20 C 8 118, 62 224, 26 336 C -2 422, 54 532, 24 648 C 4 726, 46 802, 22 885",
    duration: 1.75,
    delay: 0.18,
    stroke: "var(--p-accent)",
    width: 1.4,
    opacity: 0.22,
  },
  {
    d: "M 372 -20 C 392 124, 338 232, 374 344 C 402 428, 346 538, 376 654 C 396 732, 354 806, 378 885",
    duration: 1.75,
    delay: 0.22,
    stroke: "#141417",
    width: 1.2,
    opacity: 0.12,
  },
];

const MOBILE_CONNECTED_NODES: Array<{ cx: number; cy: number; delay: number }> = [
  { cx: 134, cy: 98, delay: 0.44 },
  { cx: 294, cy: 132, delay: 0.86 },
  { cx: 292, cy: 244, delay: 0.98 },
  { cx: 26, cy: 336, delay: 0.72 },
  { cx: 374, cy: 344, delay: 0.92 },
  { cx: 106, cy: 596, delay: 1.04 },
  { cx: 130, cy: 708, delay: 0.66 },
  { cx: 298, cy: 744, delay: 1.22 },
];

/**
 * Centerpiece signature underline flourish beneath "to Rakha's Portfolio."
 */
const SUBTITLE_SIGNATURE_FLOURISH =
  "M 18 18 C 86 6, 156 6, 182 16 C 196 22, 174 32, 166 20 C 158 8, 232 8, 302 18";

const STROKE_FINISH_MS = 1860;
const MIN_SHOWCASE_MS = 2220;
const MAX_WAIT_MS = 3800;

export default function WelcomeScreen({
  bootLoading = false,
  onStrokeComplete,
  onComplete,
}: WelcomeScreenProps) {
  const { i18n } = useTranslation();
  const isID = i18n.language?.startsWith("id");

  const [barExpanded, setBarExpanded] = useState(false);
  const [minAnimDone, setMinAnimDone] = useState(false);
  const [dataDone, setDataDone] = useState(false);

  const completedRef = useRef(false);

  const finishWelcome = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onStrokeComplete?.();
    onComplete();
  }, [onComplete, onStrokeComplete]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter") {
        finishWelcome();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [finishWelcome]);

  useEffect(() => {
    let active = true;

    const raf = requestAnimationFrame(() => {
      if (active) setBarExpanded(true);
    });

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const strokeTimer = window.setTimeout(
      () => {
        if (active) onStrokeComplete?.();
      },
      prefersReducedMotion ? 350 : STROKE_FINISH_MS
    );

    const minTimer = window.setTimeout(
      () => {
        if (active) setMinAnimDone(true);
      },
      prefersReducedMotion ? 600 : MIN_SHOWCASE_MS
    );

    const safetyTimer = window.setTimeout(
      () => {
        if (active) finishWelcome();
      },
      MAX_WAIT_MS
    );

    preloadHomeContent().finally(() => {
      if (active) setDataDone(true);
    });

    return () => {
      active = false;
      cancelAnimationFrame(raf);
      window.clearTimeout(strokeTimer);
      window.clearTimeout(minTimer);
      window.clearTimeout(safetyTimer);
    };
  }, [finishWelcome, onStrokeComplete]);

  const isFullyReady = minAnimDone && dataDone && !bootLoading;

  useEffect(() => {
    if (!isFullyReady) return;
    const exitTimer = window.setTimeout(() => {
      finishWelcome();
    }, 180);
    return () => window.clearTimeout(exitTimer);
  }, [isFullyReady, finishWelcome]);

  const progressScale = isFullyReady ? 1 : barExpanded ? 0.82 : 0.08;

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Rakha's Portfolio"
      data-testid="welcome-screen"
      initial={{ opacity: 1 }}
      exit={{
        opacity: 0,
        scale: 1.015,
        transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] },
      }}
      style={{ willChange: "opacity, transform" }}
      className="fixed inset-0 z-[120] h-[100dvh] w-full bg-[#fbfbfd] text-[#141417] flex flex-col justify-between items-center overflow-hidden select-none px-5 sm:px-8 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.75rem,env(safe-area-inset-bottom))]"
    >
      {/* Pure Static Silk Studio Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 45%, var(--p-accent-tint) 0%, rgba(251, 251, 253, 0) 65%)",
        }}
      />

      {/* ═══ DESKTOP MULTI-RIBBON CONTINUOUS CONNECTED-LINE TAPESTRY ═══ */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        className="hidden sm:block pointer-events-none absolute inset-0 w-full h-full"
      >
        <defs>
          <linearGradient id="welcome-thread-accent" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--p-accent-light)" />
            <stop offset="50%" stopColor="var(--p-accent)" />
            <stop offset="100%" stopColor="var(--p-accent-deep)" />
          </linearGradient>
          <linearGradient id="welcome-thread-dual" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--p-accent)" />
            <stop offset="52%" stopColor="#141417" />
            <stop offset="100%" stopColor="var(--p-accent-deep)" />
          </linearGradient>
        </defs>

        {DESKTOP_CONNECTED_RIBBONS.map((ribbon, idx) => (
          <g key={idx}>
            {/* Subtle Architectural Guide Track */}
            <path
              d={ribbon.d}
              stroke="var(--p-accent)"
              strokeWidth={ribbon.width}
              strokeLinecap="round"
              opacity={0.055}
            />
            {/* Vector Soft Ink Halo (Zero GPU Filter!) */}
            {ribbon.withHalo && (
              <path
                d={ribbon.d}
                pathLength={1}
                stroke="var(--p-accent)"
                strokeWidth={ribbon.width * 3}
                strokeLinecap="round"
                className="welcome-stroke-seg"
                style={{
                  opacity: 0.085,
                  animationDuration: `${ribbon.duration}s`,
                  animationDelay: `${ribbon.delay}s`,
                  animationTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              />
            )}
            {/* Animated Connected Monoline Stroke */}
            <path
              d={ribbon.d}
              pathLength={1}
              stroke={ribbon.stroke}
              strokeWidth={ribbon.width}
              strokeLinecap="round"
              className="welcome-stroke-seg"
              style={{
                opacity: ribbon.opacity,
                animationDuration: `${ribbon.duration}s`,
                animationDelay: `${ribbon.delay}s`,
                animationTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            />
          </g>
        ))}

        {/* Popping Intersection Ring Nodes */}
        {DESKTOP_CONNECTED_NODES.map((node, idx) => (
          <g
            key={idx}
            className="welcome-tail-dot"
            style={{ animationDelay: `${node.delay}s` }}
          >
            <circle
              cx={node.cx}
              cy={node.cy}
              r="7.5"
              fill="#fbfbfd"
              stroke="var(--p-accent)"
              strokeWidth="1.6"
              opacity={0.55}
            />
            <circle
              cx={node.cx}
              cy={node.cy}
              r="3"
              fill="var(--p-accent)"
              opacity={0.85}
            />
          </g>
        ))}
      </svg>

      {/* ═══ MOBILE PORTRAIT MULTI-RIBBON CONTINUOUS CONNECTED-LINE TAPESTRY ═══ */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 860"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        className="sm:hidden pointer-events-none absolute inset-0 w-full h-full"
      >
        <defs>
          <linearGradient id="welcome-thread-accent-mob" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--p-accent-light)" />
            <stop offset="50%" stopColor="var(--p-accent)" />
            <stop offset="100%" stopColor="var(--p-accent-deep)" />
          </linearGradient>
          <linearGradient id="welcome-thread-dual-mob" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#141417" />
            <stop offset="50%" stopColor="var(--p-accent)" />
            <stop offset="100%" stopColor="#141417" />
          </linearGradient>
        </defs>

        {MOBILE_CONNECTED_RIBBONS.map((ribbon, idx) => (
          <g key={idx}>
            <path
              d={ribbon.d}
              stroke="var(--p-accent)"
              strokeWidth={ribbon.width}
              strokeLinecap="round"
              opacity={0.06}
            />
            {ribbon.withHalo && (
              <path
                d={ribbon.d}
                pathLength={1}
                stroke="var(--p-accent)"
                strokeWidth={ribbon.width * 2.8}
                strokeLinecap="round"
                className="welcome-stroke-seg"
                style={{
                  opacity: 0.09,
                  animationDuration: `${ribbon.duration}s`,
                  animationDelay: `${ribbon.delay}s`,
                  animationTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              />
            )}
            <path
              d={ribbon.d}
              pathLength={1}
              stroke={ribbon.stroke}
              strokeWidth={ribbon.width}
              strokeLinecap="round"
              className="welcome-stroke-seg"
              style={{
                opacity: ribbon.opacity,
                animationDuration: `${ribbon.duration}s`,
                animationDelay: `${ribbon.delay}s`,
                animationTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            />
          </g>
        ))}

        {MOBILE_CONNECTED_NODES.map((node, idx) => (
          <g
            key={idx}
            className="welcome-tail-dot"
            style={{ animationDelay: `${node.delay}s` }}
          >
            <circle
              cx={node.cx}
              cy={node.cy}
              r="5.8"
              fill="#fbfbfd"
              stroke="var(--p-accent)"
              strokeWidth="1.5"
              opacity={0.6}
            />
            <circle
              cx={node.cx}
              cy={node.cy}
              r="2.4"
              fill="var(--p-accent)"
              opacity={0.9}
            />
          </g>
        ))}
      </svg>

      {/* Top-Right Discreet Skip Action (No Domain/Portfolio Badge Clutter) */}
      <div className="relative z-10 w-full max-w-5xl mx-auto flex items-center justify-end">
        <button
          type="button"
          onClick={finishWelcome}
          aria-label={isID ? "Lewati animasi pembuka" : "Skip welcome screen"}
          className="px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-medium text-zinc-400 hover:text-zinc-800 transition-colors cursor-pointer bg-transparent"
        >
          {isID ? "Lewati" : "Skip"}
        </button>
      </div>

      {/* Centerpiece Apple MacBook "welcome" Calligraphy + Connected Signature Flourish */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center my-auto w-full max-w-2xl px-2 text-center">
        <div className="relative w-[min(86vw,330px)] sm:w-[460px] md:w-[540px] flex items-center justify-center">
          <svg
            viewBox="22 10 762 162"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="w-full h-auto overflow-visible"
          >
            <defs>
              <linearGradient id="apple-welcome-ink" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#141417" />
                <stop offset="56%" stopColor="#18181b" />
                <stop offset="86%" stopColor="var(--p-accent-deep)" />
                <stop offset="100%" stopColor="var(--p-accent)" />
              </linearGradient>
            </defs>

            {WELCOME_CURSIVE_STROKES.map((seg, idx) => (
              <path
                key={idx}
                d={seg.d}
                pathLength={1}
                stroke="url(#apple-welcome-ink)"
                strokeWidth="9.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="welcome-stroke-seg"
                style={{
                  animationDuration: `${seg.duration}s`,
                  animationDelay: `${seg.delay}s`,
                  animationTimingFunction: seg.easing,
                }}
              />
            ))}

            <circle
              cx="775"
              cy="118"
              r="5.2"
              fill="var(--p-accent)"
              className="welcome-tail-dot"
              style={{ animationDelay: "1.83s" }}
            />
          </svg>
        </div>

        {/* Clean Editorial Reveal + Connected Monoline Signature Underline */}
        <h1
          className="welcome-fade-rise mt-2 sm:mt-3 font-heading text-[1.05rem] sm:text-[1.35rem] md:text-[1.5rem] tracking-[-0.025em] leading-snug m-0"
          style={{ animationDelay: "1.02s" }}
        >
          <span className="sr-only">Welcome </span>
          <span className="font-normal text-zinc-400">to </span>
          <span className="font-bold text-[#141417]">Rakha&apos;s Portfolio</span>
          <span className="font-extrabold" style={{ color: "var(--p-accent)" }}>
            .
          </span>
        </h1>

        <svg
          aria-hidden="true"
          viewBox="0 0 320 34"
          fill="none"
          className="w-44 sm:w-56 h-auto mt-1 overflow-visible pointer-events-none"
        >
          <path
            d={SUBTITLE_SIGNATURE_FLOURISH}
            pathLength={1}
            stroke="url(#welcome-thread-accent)"
            strokeWidth="2.1"
            strokeLinecap="round"
            className="welcome-stroke-seg"
            style={{
              opacity: 0.72,
              animationDuration: "0.52s",
              animationDelay: "1.34s",
              animationTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          />
        </svg>
      </div>

      {/* Minimalist Apple macOS Hairline Boot Bar */}
      <div
        className="welcome-fade-rise relative z-10 flex flex-col items-center pb-1"
        style={{ animationDelay: "0.25s" }}
      >
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progressScale * 100)}
          aria-label="Home content loading progress"
          className="w-36 sm:w-44 h-[3px] rounded-full bg-zinc-900/[0.08] overflow-hidden"
        >
          <div
            className="h-full w-full rounded-full origin-left"
            style={{
              background: "var(--p-accent-gradient)",
              transform: `scaleX(${progressScale})`,
              transition: isFullyReady
                ? "transform 0.22s cubic-bezier(0.22, 1, 0.36, 1)"
                : "transform 1.85s cubic-bezier(0.16, 0.84, 0.32, 1)",
              willChange: "transform",
            }}
          />
        </div>
      </div>
    </motion.div>
  );
}
