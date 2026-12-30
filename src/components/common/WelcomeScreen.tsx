import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  preloadHomeContent,
  type PreloadStageKey,
} from "@/lib/homePreloader";

interface WelcomeScreenProps {
  /** Whether external boot checks (e.g. maintenance gate) are still loading */
  bootLoading?: boolean;
  /** Invoked when both the welcome calligraphy and Home content preload complete (or user skips) */
  onComplete: () => void;
}

/**
 * Visually-verified 6-segment MacBook "hello"-style continuous monoline cursive
 * SVG paths spelling "welcome" with C1 smooth loops and zero double-overdraw.
 */
const WELCOME_CURSIVE_STROKES: Array<{
  d: string;
  duration: number;
  delay: number;
}> = [
  {
    // Lead-in sweep -> w -> first e -> tall MacBook l -> lead-in to c crest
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
    duration: 0.96,
    delay: 0.08,
  },
  {
    // c bowl -> glide to left shoulder of o
    d: [
      "M 410 95",
      "C 403 83, 375 84, 367 114",
      "C 359 142, 377 153, 399 152",
      "C 419 151, 430 132, 438 112",
    ].join(" "),
    duration: 0.22,
    delay: 1.03,
  },
  {
    // o full smooth oval
    d: [
      "M 438 112",
      "C 445 90, 463 84, 477 88",
      "C 493 93, 497 118, 488 137",
      "C 479 154, 454 155, 442 140",
      "C 432 128, 434 118, 438 112",
    ].join(" "),
    duration: 0.22,
    delay: 1.24,
  },
  {
    // o top-right connector -> m stem 1
    d: [
      "M 487 97",
      "C 496 105, 512 101, 524 88",
      "C 520 112, 515 136, 514 152",
    ].join(" "),
    duration: 0.14,
    delay: 1.45,
  },
  {
    // m arch 1
    d: [
      "M 516 142",
      "C 525 100, 543 86, 559 88",
      "C 573 90, 570 126, 566 152",
    ].join(" "),
    duration: 0.15,
    delay: 1.58,
  },
  {
    // m arch 2 -> final e -> rising Apple tail flourish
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
    duration: 0.34,
    delay: 1.72,
  },
];

/**
 * Ambient Threads-inspired continuous single-line background ribbon path.
 */
const THREADS_AMBIENT_RIBBON =
  "M -40 290 C 90 250, 175 105, 110 58 C 52 16, 12 112, 86 168 C 165 228, 340 180, 460 95 C 575 14, 690 36, 665 112 C 642 182, 545 148, 590 82 C 638 12, 790 54, 920 18";

const MIN_SHOWCASE_MS = 2350;
const MAX_WAIT_MS = 4200;

export default function WelcomeScreen({
  bootLoading = false,
  onComplete,
}: WelcomeScreenProps) {
  const { i18n } = useTranslation();
  const isID = i18n.language?.startsWith("id");

  const [targetPercent, setTargetPercent] = useState(14);
  const [displayPercent, setDisplayPercent] = useState(8);
  const [stage, setStage] = useState<PreloadStageKey>("workspace");
  const [minAnimDone, setMinAnimDone] = useState(false);
  const [dataDone, setDataDone] = useState(false);

  const completedRef = useRef(false);

  const finishWelcome = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  }, [onComplete]);

  // Lock body scroll while the full-screen Welcome Screen is active
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Keyboard shortcut (Escape / Enter) to skip anytime
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter") {
        finishWelcome();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [finishWelcome]);

  // Kick off real Home content preloading + minimum calligraphy showcase timer + hard safety ceiling
  useEffect(() => {
    let active = true;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const minTimer = window.setTimeout(
      () => {
        if (active) setMinAnimDone(true);
      },
      prefersReducedMotion ? 750 : MIN_SHOWCASE_MS
    );

    const safetyTimer = window.setTimeout(() => {
      if (active) {
        setTargetPercent(100);
        setDisplayPercent(100);
        setStage("ready");
        finishWelcome();
      }
    }, MAX_WAIT_MS);

    preloadHomeContent(({ percent, stage: nextStage }) => {
      if (!active) return;
      setTargetPercent((prev) => Math.max(prev, percent));
      setStage(nextStage);
    }).finally(() => {
      if (!active) return;
      setTargetPercent(100);
      setStage("ready");
      setDataDone(true);
    });

    return () => {
      active = false;
      window.clearTimeout(minTimer);
      window.clearTimeout(safetyTimer);
    };
  }, [finishWelcome]);

  // Smoothly interpolate visual progress percentage toward real preload progress
  useEffect(() => {
    const interval = window.setInterval(() => {
      setDisplayPercent((prev) => {
        const effectiveTarget =
          dataDone && !bootLoading ? 100 : Math.min(targetPercent, 94);
        if (prev >= effectiveTarget) return prev;
        const step = Math.max(2, Math.ceil((effectiveTarget - prev) * 0.24));
        return Math.min(effectiveTarget, prev + step);
      });
    }, 45);
    return () => window.clearInterval(interval);
  }, [targetPercent, dataDone, bootLoading]);

  // Exit once calligraphy showcase, Home content preload, and boot check are all ready
  useEffect(() => {
    if (minAnimDone && dataDone && !bootLoading && displayPercent >= 98) {
      const exitTimer = window.setTimeout(() => {
        finishWelcome();
      }, 180);
      return () => window.clearTimeout(exitTimer);
    }
  }, [minAnimDone, dataDone, bootLoading, displayPercent, finishWelcome]);

  const stageLabel = (() => {
    if (stage === "ready" && !bootLoading) {
      return isID ? "Siap dijelajahi" : "Ready to explore";
    }
    if (stage === "datasets") {
      return isID ? "Menyiapkan proyek & prestasi..." : "Syncing projects & honors...";
    }
    if (stage === "modules") {
      return isID ? "Memuat komponen beranda..." : "Loading home modules...";
    }
    return isID ? "Menyiapkan ruang portofolio..." : "Preparing portfolio studio...";
  })();

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Rakha Portofolio"
      data-testid="welcome-screen"
      initial={{ opacity: 1 }}
      exit={{
        opacity: 0,
        scale: 1.025,
        filter: "blur(10px)",
        transition: { duration: 0.48, ease: [0.22, 1, 0.36, 1] },
      }}
      className="fixed inset-0 z-[120] h-[100dvh] w-full bg-background text-foreground flex flex-col justify-between overflow-hidden select-none px-4 sm:px-8 pt-[max(0.9rem,env(safe-area-inset-top))] pb-[max(1.1rem,env(safe-area-inset-bottom))]"
    >
      {/* Studio Ambient Top Radial Wash + Fine Architectural Dot Matrix */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 85% 55% at 50% 38%, var(--p-accent-tint) 0%, transparent 72%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35] dark:opacity-[0.22] bg-dot-grid"
      />

      {/* Threads-Inspired Ambient Continuous Monoline Ribbon in Background */}
      <svg
        aria-hidden="true"
        viewBox="0 0 880 320"
        fill="none"
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[135vw] max-w-[1120px] h-auto opacity-[0.11] dark:opacity-[0.16]"
      >
        <motion.path
          d={THREADS_AMBIENT_RIBBON}
          stroke="var(--p-accent)"
          strokeWidth="2.2"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 2.2, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>

      {/* Top Safe-Area Floating Studio Bar */}
      <div className="relative z-10 w-full max-w-5xl mx-auto flex items-center justify-between gap-2">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-card/90 backdrop-blur-md border border-border shadow-2xs"
        >
          <span className="relative flex h-1.5 w-1.5 sm:h-2 sm:w-2 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 sm:h-2 sm:w-2 bg-emerald-500" />
          </span>
          <span className="font-mono text-[9.5px] sm:text-[10.5px] font-bold tracking-wider uppercase text-muted-foreground">
            mrakha.my.id
          </span>
        </motion.div>

        <motion.button
          type="button"
          onClick={finishWelcome}
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          aria-label={isID ? "Lewati animasi pembuka" : "Skip welcome screen"}
          className="inline-flex items-center gap-1 h-7 sm:h-8 px-2.5 sm:px-3.5 rounded-full bg-card/90 hover:bg-secondary backdrop-blur-md border border-border text-[10.5px] sm:text-[11px] font-semibold text-muted-foreground hover:text-foreground transition-colors shadow-2xs cursor-pointer"
        >
          <span>{isID ? "Lewati" : "Skip"}</span>
          <ArrowUpRight size={12} />
        </motion.button>
      </div>

      {/* Centerpiece Stage: MacBook "hello" × Threads Continuous Calligraphy + Editorial Title */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center my-auto px-2 text-center">
        {/* Subtle Floating Mascot Greeting Chip */}
        <motion.div
          initial={{ opacity: 0, scale: 0.88, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
          className="mb-2 sm:mb-3 inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full studio-badge-accent text-[10px] sm:text-[11px] font-bold shadow-2xs"
        >
          <Sparkles size={11} className="shrink-0" />
          <span>Portfolio Studio · v2.0</span>
        </motion.div>

        {/* Responsive MacBook-Style Continuous Monoline Cursive "welcome" SVG */}
        <div className="relative w-[min(90vw,340px)] sm:w-[470px] md:w-[560px] flex items-center justify-center">
          <svg
            viewBox="18 8 766 172"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="w-full h-auto overflow-visible"
          >
            <defs>
              <linearGradient id="welcome-ink-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="hsl(var(--foreground))" />
                <stop offset="62%" stopColor="hsl(var(--foreground))" />
                <stop offset="100%" stopColor="var(--p-accent)" />
              </linearGradient>
              <linearGradient id="welcome-glow-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="var(--p-accent)" stopOpacity="0.25" />
                <stop offset="50%" stopColor="var(--p-accent-light)" stopOpacity="0.55" />
                <stop offset="100%" stopColor="var(--p-accent)" stopOpacity="0.7" />
              </linearGradient>
              <filter id="welcome-soft-bloom" x="-15%" y="-25%" width="130%" height="150%">
                <feGaussianBlur stdDeviation="6.5" />
              </filter>
            </defs>

            {/* Layer 1: Soft Studio Accent Bloom following the pen */}
            <g filter="url(#welcome-soft-bloom)">
              {WELCOME_CURSIVE_STROKES.map((seg, idx) => (
                <motion.path
                  key={`glow-${idx}`}
                  d={seg.d}
                  stroke="url(#welcome-glow-grad)"
                  strokeWidth="15"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.7 }}
                  transition={{
                    pathLength: {
                      duration: seg.duration,
                      delay: seg.delay,
                      ease: "easeInOut",
                    },
                    opacity: { duration: 0.08, delay: seg.delay },
                  }}
                />
              ))}
            </g>

            {/* Layer 2: Crisp Apple Monoline Calligraphic Ink Stroke */}
            {WELCOME_CURSIVE_STROKES.map((seg, idx) => (
              <motion.path
                key={`ink-${idx}`}
                d={seg.d}
                stroke="url(#welcome-ink-grad)"
                strokeWidth="10.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{
                  pathLength: {
                    duration: seg.duration,
                    delay: seg.delay,
                    ease: idx === 0 ? [0.25, 0.1, 0.25, 1] : "linear",
                  },
                  opacity: { duration: 0.04, delay: seg.delay },
                }}
              />
            ))}

            {/* Signature Accent Period / Sparkle Pop at the Rising Tail */}
            <motion.circle
              cx="775"
              cy="118"
              r="5.5"
              fill="var(--p-accent)"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: [0, 1.3, 1], opacity: 1 }}
              transition={{ duration: 0.32, delay: 2.04, ease: "easeOut" }}
            />
          </svg>
        </div>

        {/* Synchronized Editorial Headline: "to Rakha Portofolio" */}
        <motion.div
          initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.55, delay: 1.15, ease: [0.22, 1, 0.36, 1] }}
          className="mt-1 sm:mt-2 space-y-1.5 sm:space-y-2 max-w-[92vw]"
        >
          <h1 className="font-heading text-[1.15rem] sm:text-[1.6rem] md:text-[1.85rem] font-extrabold tracking-[-0.03em] text-foreground leading-tight m-0">
            <span className="sr-only">Welcome </span>
            <span className="text-muted-foreground font-semibold">to </span>
            <span className="text-gradient">Rakha Portofolio</span>
          </h1>

          <p className="text-[10.5px] sm:text-xs font-medium text-muted-foreground tracking-tight m-0">
            <span className="sm:hidden">IT PM · Product Manager · Software Dev</span>
            <span className="hidden sm:inline">
              IT Project Manager · Product Manager · Software Developer
            </span>
          </p>
        </motion.div>
      </div>

      {/* Bottom Live Home-Content Preload Capsule (macOS Setup Progress Bar) */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full flex flex-col items-center gap-2"
      >
        <div className="w-[min(86vw,268px)] sm:w-[312px] p-2.5 sm:p-3 rounded-[18px] sm:rounded-[20px] bg-card/90 backdrop-blur-md border border-border shadow-2xs space-y-1.5 sm:space-y-2">
          <div className="flex items-center justify-between gap-2 text-[10.5px] sm:text-[11px]">
            <span className="font-semibold text-muted-foreground truncate">
              {stageLabel}
            </span>
            <span className="font-mono font-bold text-foreground shrink-0">
              {displayPercent}%
            </span>
          </div>

          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={displayPercent}
            aria-label="Home content loading progress"
            className="h-1.5 w-full rounded-full bg-secondary overflow-hidden"
          >
            <motion.div
              className="h-full rounded-full"
              style={{ background: "var(--p-accent-gradient)" }}
              initial={{ width: "8%" }}
              animate={{ width: `${displayPercent}%` }}
              transition={{ duration: 0.18, ease: "easeOut" }}
            />
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
