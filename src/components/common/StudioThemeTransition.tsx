import { useEffect, useState } from "react";
import {
  STUDIO_ACCENT_TRANSITION_EVENT,
  type StudioAccentTransitionDetail,
} from "@/lib/studioAccent";

interface ActiveTransition extends StudioAccentTransitionDetail {
  id: number;
}

const DROP_VECTORS = [
  { dx: "-52px", dy: "26px", delay: "0ms", size: 9 },
  { dx: "54px", dy: "22px", delay: "30ms", size: 8 },
  { dx: "-34px", dy: "56px", delay: "50ms", size: 7 },
  { dx: "36px", dy: "52px", delay: "60ms", size: 9 },
  { dx: "0px", dy: "64px", delay: "20ms", size: 6 },
];

const LIME_DIAMONDS = [
  { dx: "-44px", dy: "36px", delay: "10ms", size: 11 },
  { dx: "48px", dy: "30px", delay: "40ms", size: 10 },
  { dx: "-16px", dy: "62px", delay: "60ms", size: 9 },
  { dx: "26px", dy: "58px", delay: "25ms", size: 12 },
];

/**
 * Lightweight, 60fps pure-CSS theme switch transition overlay.
 * Renders distinct elemental FX per Studio Accent ('sky' water ripple,
 * 'coral' solar flare sweep, 'lime' botanical breeze sweep) from the tap origin.
 * Auto-unmounts after ~720ms and respects prefers-reduced-motion.
 */
export function StudioThemeTransition() {
  const [fx, setFx] = useState<ActiveTransition | null>(null);

  useEffect(() => {
    let seq = 0;
    let clearTimer: ReturnType<typeof setTimeout> | null = null;

    const onTransition = (e: Event) => {
      if (
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }
      const detail = (e as CustomEvent<StudioAccentTransitionDetail>).detail;
      if (!detail?.accent) return;

      seq += 1;
      setFx({ ...detail, id: seq });

      if (clearTimer) clearTimeout(clearTimer);
      clearTimer = setTimeout(() => {
        setFx(null);
      }, 760);
    };

    window.addEventListener(STUDIO_ACCENT_TRANSITION_EVENT, onTransition);
    return () => {
      window.removeEventListener(STUDIO_ACCENT_TRANSITION_EVENT, onTransition);
      if (clearTimer) clearTimeout(clearTimer);
    };
  }, []);

  if (!fx) return null;

  return (
    <div
      key={fx.id}
      aria-hidden="true"
      className="studio-theme-fx fixed inset-0 pointer-events-none overflow-hidden z-[90]"
    >
      {/* ── OCEAN BLUE: Expanding Water Ripple & Cool Mist ── */}
      {fx.accent === "sky" && (
        <>
          <div
            className="absolute rounded-full"
            style={{
              left: fx.x,
              top: fx.y,
              width: "120vmin",
              height: "120vmin",
              background:
                "radial-gradient(circle, rgba(56,189,248,0.28) 0%, rgba(14,165,233,0.12) 40%, transparent 72%)",
              animation: "themeWaterSplash 720ms cubic-bezier(0.22, 1, 0.36, 1) forwards",
              willChange: "transform, opacity",
            }}
          />
          <div
            className="absolute rounded-full border-2 border-sky-400/75"
            style={{
              left: fx.x,
              top: fx.y,
              width: "90vmin",
              height: "90vmin",
              animation: "themeWaveRipple 680ms cubic-bezier(0.16, 1, 0.3, 1) forwards",
              willChange: "transform, opacity",
            }}
          />
          <div
            className="absolute rounded-full border border-cyan-300/70"
            style={{
              left: fx.x,
              top: fx.y,
              width: "74vmin",
              height: "74vmin",
              animation: "themeWaveRipple 720ms cubic-bezier(0.16, 1, 0.3, 1) 70ms forwards",
              willChange: "transform, opacity",
              opacity: 0,
            }}
          />
          {DROP_VECTORS.map((d, i) => (
            <span
              key={i}
              className="absolute rounded-full bg-sky-400/80"
              style={
                {
                  left: fx.x,
                  top: fx.y,
                  width: d.size,
                  height: d.size,
                  "--dx": d.dx,
                  "--dy": d.dy,
                  animation: `themeDropDrift 540ms cubic-bezier(0.22, 1, 0.36, 1) ${d.delay} forwards`,
                  willChange: "transform, opacity",
                } as React.CSSProperties
              }
            />
          ))}
        </>
      )}

      {/* ── SUNSET CORAL: Rising Solar Arc & Diagonal Warm Sheen ── */}
      {fx.accent === "coral" && (
        <>
          <div
            className="absolute left-1/2 bottom-[-28vmin] rounded-full"
            style={{
              width: "160vmin",
              height: "110vmin",
              background:
                "radial-gradient(ellipse at center, rgba(255,116,72,0.34) 0%, rgba(255,87,36,0.16) 42%, transparent 72%)",
              animation: "themeSolarArc 720ms cubic-bezier(0.22, 1, 0.36, 1) forwards",
              willChange: "transform, opacity",
            }}
          />
          <div
            className="absolute rounded-full border-[3px] border-orange-400/75"
            style={{
              left: fx.x,
              top: fx.y,
              width: "82vmin",
              height: "82vmin",
              boxShadow: "0 0 28px rgba(255, 87, 36, 0.25)",
              animation: "themeEmberRing 640ms cubic-bezier(0.16, 1, 0.3, 1) forwards",
              willChange: "transform, opacity",
            }}
          />
          <div
            className="absolute top-[-20%] bottom-[-20%] left-0 w-[44vw]"
            style={{
              background:
                "linear-gradient(90deg, transparent 0%, rgba(255,140,80,0.22) 50%, transparent 100%)",
              animation: "themeFlareStreak 660ms cubic-bezier(0.22, 1, 0.36, 1) forwards",
              willChange: "transform, opacity",
            }}
          />
        </>
      )}

      {/* ── VOLT LIME: Crisp Diagonal Breeze Sweep & Botanical Diamond Glints ── */}
      {fx.accent === "lime" && (
        <>
          <div
            className="absolute inset-y-0 left-[-20%] w-[52vw]"
            style={{
              background:
                "linear-gradient(90deg, transparent 0%, rgba(163,230,53,0.26) 46%, rgba(132,204,22,0.16) 62%, transparent 100%)",
              animation: "themeBreezeSweep 680ms cubic-bezier(0.22, 1, 0.36, 1) forwards",
              willChange: "transform, opacity",
            }}
          />
          <div
            className="absolute inset-y-0 left-[-20%] w-[26vw]"
            style={{
              background:
                "linear-gradient(90deg, transparent 0%, rgba(190,242,100,0.32) 50%, transparent 100%)",
              animation: "themeBreezeSweep 620ms cubic-bezier(0.22, 1, 0.36, 1) 80ms forwards",
              willChange: "transform, opacity",
              opacity: 0,
            }}
          />
          <div
            className="absolute rounded-[28%] border-2 border-lime-500/75"
            style={{
              left: fx.x,
              top: fx.y,
              width: "68vmin",
              height: "68vmin",
              animation: "themeLimePulse 640ms cubic-bezier(0.16, 1, 0.3, 1) forwards",
              willChange: "transform, opacity",
            }}
          />
          {LIME_DIAMONDS.map((d, i) => (
            <span
              key={i}
              className="absolute rounded-[2px] bg-lime-400/90"
              style={
                {
                  left: fx.x,
                  top: fx.y,
                  width: d.size,
                  height: d.size,
                  "--dx": d.dx,
                  "--dy": d.dy,
                  animation: `themeDiamondSpin 580ms cubic-bezier(0.22, 1, 0.36, 1) ${d.delay} forwards`,
                  willChange: "transform, opacity",
                } as React.CSSProperties
              }
            />
          ))}
        </>
      )}
    </div>
  );
}

export default StudioThemeTransition;
