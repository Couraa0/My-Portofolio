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

/**
 * Ultra-subtle architectural Threads monoline arc in background.
 */
const THREADS_SILK_RIBBON =
  "M -60 275 C 95 245, 180 100, 112 56 C 55 18, 16 108, 88 164 C 168 225, 345 178, 465 92 C 580 12, 692 34, 666 110 C 644 178, 548 146, 592 80 C 640 12, 795 52, 940 16";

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

  // Only 2 discrete booleans -> zero high-frequency React re-renders during stroke playback!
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

    // Trigger smooth GPU CSS scaleX glide on next frame (zero JS interval!)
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

    const safetyTimer = window.setTimeout(() => {
      if (active) finishWelcome();
    }, MAX_WAIT_MS);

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
      {/* Pure Static Silk Studio Aura (GPU-cached static gradient, zero animated blur filter) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 44%, var(--p-accent-tint) 0%, rgba(251, 251, 253, 0) 62%)",
        }}
      />

      {/* Whisper-Subtle Architectural Threads Monoline Ribbon */}
      <svg
        aria-hidden="true"
        viewBox="0 0 880 310"
        fill="none"
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[135vw] max-w-[1080px] h-auto opacity-[0.075]"
      >
        <path
          d={THREADS_SILK_RIBBON}
          pathLength={1}
          stroke="var(--p-accent)"
          strokeWidth="1.8"
          strokeLinecap="round"
          className="welcome-stroke-seg"
          style={{
            animationDuration: "1.9s",
            animationDelay: "0.05s",
            animationTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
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

      {/* Centerpiece Apple MacBook "welcome" Calligraphy + Clean Editorial Sub-Line */}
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

        {/* Clean, Understated Luxury Editorial Reveal (Zero Badges, Zero Extra Labels) */}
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
      </div>

      {/* Minimalist Apple macOS Hairline Boot Bar (Pure GPU scaleX, No Box / No Text Noise) */}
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
