import React, { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

/**
 * Desktop Full-Document Continuous Connected Ribbon (viewBox 0 0 1440 3200).
 * Weaves along left & right architectural studio gutters with cursive loops and
 * diagonal cross-sweeps behind the white Bento cards.
 */
const DESKTOP_PRIMARY_SCROLL_PATH = [
  "M 118 42",
  "C 42 165, 198 282, 112 378",
  "C 66 430, 26 372, 84 332",
  "C 162 278, 390 540, 720 572",
  "C 1060 605, 1345 640, 1342 786",
  "C 1339 862, 1252 842, 1286 784",
  "C 1326 716, 1412 965, 1316 1124",
  "C 1218 1286, 940 1235, 718 1295",
  "C 455 1365, 88 1340, 92 1516",
  "C 95 1592, 184 1566, 146 1506",
  "C 104 1438, 32 1720, 126 1882",
  "C 224 2050, 520 1980, 742 2042",
  "C 995 2112, 1358 2095, 1348 2268",
  "C 1342 2345, 1254 2322, 1290 2262",
  "C 1332 2192, 1408 2470, 1304 2642",
  "C 1192 2828, 860 2785, 680 2882",
  "C 462 2998, 152 2965, 112 3155",
].join(" ");

/**
 * Counter-Weaving Secondary Twin Connected Thread (richer dual-helix feel on Home & pages).
 */
const DESKTOP_SECONDARY_SCROLL_PATH = [
  "M 1324 58",
  "C 1396 188, 1248 298, 1330 396",
  "C 1374 448, 1412 390, 1354 348",
  "C 1274 290, 1020 555, 710 598",
  "C 385 642, 92 678, 96 824",
  "C 99 896, 184 876, 150 818",
  "C 110 752, 34 1015, 132 1168",
  "C 238 1332, 540 1275, 748 1338",
  "C 1010 1416, 1356 1392, 1348 1564",
  "C 1344 1638, 1258 1614, 1294 1554",
  "C 1336 1486, 1408 1762, 1308 1928",
  "C 1204 2100, 900 2035, 685 2096",
  "C 432 2168, 86 2152, 94 2322",
  "C 98 2396, 184 2372, 148 2314",
  "C 108 2248, 38 2525, 142 2692",
  "C 256 2875, 580 2830, 775 2925",
  "C 995 3032, 1285 2995, 1328 3155",
].join(" ");

const DESKTOP_WAYPOINT_NODES: Array<{ cx: number; cy: number; threshold: number }> = [
  { cx: 112, cy: 356, threshold: 0.08 },
  { cx: 1330, cy: 372, threshold: 0.11 },
  { cx: 1316, cy: 806, threshold: 0.24 },
  { cx: 122, cy: 842, threshold: 0.26 },
  { cx: 118, cy: 1536, threshold: 0.46 },
  { cx: 1322, cy: 1582, threshold: 0.49 },
  { cx: 1318, cy: 2292, threshold: 0.71 },
  { cx: 120, cy: 2342, threshold: 0.73 },
  { cx: 1304, cy: 2642, threshold: 0.85 },
];

/**
 * Dedicated Mobile Portrait Full-Document Connected Ribbon (viewBox 0 0 400 3200).
 * Keeps visible loops & nodes right along the 14px left/right mobile margins and
 * sweeps diagonally across every inter-section gap so mobile scrolling feels super alive!
 */
const MOBILE_PRIMARY_SCROLL_PATH = [
  "M 378 36",
  "C 396 142, 344 218, 376 286",
  "C 394 324, 352 346, 358 302",
  "C 366 248, 252 468, 198 494",
  "C 122 530, 14 552, 16 668",
  "C 18 722, 54 706, 36 664",
  "C 16 618, 6 832, 24 962",
  "C 44 1102, 162 1138, 214 1168",
  "C 292 1212, 386 1236, 384 1358",
  "C 382 1412, 346 1396, 364 1354",
  "C 384 1308, 394 1525, 374 1662",
  "C 352 1808, 234 1842, 182 1874",
  "C 104 1922, 14 1948, 16 2068",
  "C 18 2122, 54 2106, 36 2064",
  "C 16 2018, 8 2245, 26 2382",
  "C 46 2528, 168 2565, 222 2598",
  "C 302 2646, 386 2672, 382 2796",
  "C 380 2850, 344 2834, 362 2792",
  "C 382 2746, 392 2965, 368 3155",
].join(" ");

const MOBILE_SECONDARY_SCROLL_PATH = [
  "M 22 52",
  "C 4 156, 56 232, 24 302",
  "C 6 340, 48 362, 42 318",
  "C 34 264, 152 486, 206 512",
  "C 282 548, 386 572, 384 688",
  "C 382 742, 346 726, 364 684",
  "C 384 638, 394 852, 376 984",
  "C 356 1124, 238 1160, 186 1190",
  "C 108 1236, 14 1260, 16 1382",
  "C 18 1436, 54 1420, 36 1378",
  "C 16 1332, 6 1548, 26 1686",
  "C 48 1832, 166 1866, 218 1898",
  "C 296 1946, 386 1972, 384 2092",
  "C 382 2146, 346 2130, 364 2088",
  "C 384 2042, 392 2268, 374 2406",
  "C 354 2552, 232 2588, 178 2622",
  "C 98 2672, 14 2698, 18 2822",
  "C 20 2876, 56 2860, 38 2818",
  "C 18 2772, 8 2980, 32 3155",
].join(" ");

const MOBILE_WAYPOINT_NODES: Array<{ cx: number; cy: number; threshold: number }> = [
  { cx: 374, cy: 298, threshold: 0.08 },
  { cx: 26, cy: 312, threshold: 0.09 },
  { cx: 22, cy: 682, threshold: 0.21 },
  { cx: 378, cy: 702, threshold: 0.22 },
  { cx: 378, cy: 1372, threshold: 0.43 },
  { cx: 22, cy: 1396, threshold: 0.44 },
  { cx: 22, cy: 2082, threshold: 0.65 },
  { cx: 378, cy: 2106, threshold: 0.66 },
  { cx: 376, cy: 2810, threshold: 0.87 },
];

/**
 * Full-page 120fps Scroll-Linked Continuous Connected Lines Canvas.
 * Uses direct DOM ref `strokeDashoffset` updates inside a single passive `requestAnimationFrame`
 * smoothing loop (0 React re-renders during scroll, 0% CPU when idle).
 */
export const ScrollConnectedLines: React.FC = () => {
  const location = useLocation();
  const isHome = location.pathname === "/";

  const deskPrimaryRef = useRef<SVGPathElement | null>(null);
  const deskHaloRef = useRef<SVGPathElement | null>(null);
  const deskSecondaryRef = useRef<SVGPathElement | null>(null);

  const mobPrimaryRef = useRef<SVGPathElement | null>(null);
  const mobHaloRef = useRef<SVGPathElement | null>(null);
  const mobSecondaryRef = useRef<SVGPathElement | null>(null);

  const deskNodeRefs = useRef<Array<SVGGElement | null>>([]);
  const mobNodeRefs = useRef<Array<SVGGElement | null>>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let currentProgress = 0.08;
    let targetProgress = 0.08;
    let rafId: number | null = null;

    const applyProgress = (p: number) => {
      const clamped = Math.max(0.05, Math.min(1, p));
      const primaryOffset = String(1 - clamped);
      const secondaryClamped = Math.max(0.04, Math.min(1, clamped * 0.96));
      const secondaryOffset = String(1 - secondaryClamped);

      if (deskPrimaryRef.current) deskPrimaryRef.current.style.strokeDashoffset = primaryOffset;
      if (deskHaloRef.current) deskHaloRef.current.style.strokeDashoffset = primaryOffset;
      if (deskSecondaryRef.current) {
        deskSecondaryRef.current.style.strokeDashoffset = secondaryOffset;
      }

      if (mobPrimaryRef.current) mobPrimaryRef.current.style.strokeDashoffset = primaryOffset;
      if (mobHaloRef.current) mobHaloRef.current.style.strokeDashoffset = primaryOffset;
      if (mobSecondaryRef.current) {
        mobSecondaryRef.current.style.strokeDashoffset = secondaryOffset;
      }

      for (let i = 0; i < DESKTOP_WAYPOINT_NODES.length; i++) {
        const el = deskNodeRefs.current[i];
        if (!el) continue;
        const reached = clamped >= DESKTOP_WAYPOINT_NODES[i].threshold;
        el.style.opacity = reached ? "1" : "0.18";
      }

      for (let i = 0; i < MOBILE_WAYPOINT_NODES.length; i++) {
        const el = mobNodeRefs.current[i];
        if (!el) continue;
        const reached = clamped >= MOBILE_WAYPOINT_NODES[i].threshold;
        el.style.opacity = reached ? "1" : "0.2";
      }
    };

    const computeTarget = () => {
      const docEl = document.documentElement;
      const scrollTop = window.scrollY || docEl.scrollTop || 0;
      const maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
      // Start with a tasteful top 9% lead-in already visible in the Hero viewport,
      // then draw smoothly down to 100% as the visitor scrolls toward the Footer.
      const raw = scrollTop / maxScroll;
      targetProgress = Math.min(1, 0.09 + raw * 0.91);
    };

    const tick = () => {
      const diff = targetProgress - currentProgress;
      if ( prefersReducedMotion || Math.abs(diff) < 0.0015 ) {
        currentProgress = targetProgress;
        applyProgress(currentProgress);
        rafId = null;
        return;
      }
      currentProgress += diff * 0.2;
      applyProgress(currentProgress);
      rafId = window.requestAnimationFrame(tick);
    };

    const scheduleUpdate = () => {
      computeTarget();
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    // Initial sync + re-measure when lazy sections mount and expand document height
    computeTarget();
    currentProgress = targetProgress;
    applyProgress(currentProgress);

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined" && document.body) {
      resizeObserver = new ResizeObserver(() => scheduleUpdate());
      resizeObserver.observe(document.body);
    }

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (resizeObserver) resizeObserver.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [location.pathname]);

  return (
    <div
      aria-hidden="true"
      data-testid="scroll-connected-lines"
      className="pointer-events-none absolute inset-x-0 top-0 bottom-0 z-[2] overflow-hidden select-none"
    >
      {/* ═══ DESKTOP FULL-DOCUMENT SCROLL-CONNECTED RIBBONS ═══ */}
      <svg
        viewBox="0 0 1440 3200"
        preserveAspectRatio="none"
        fill="none"
        className="hidden md:block w-full h-full"
      >
        <defs>
          <linearGradient id="scroll-line-grad-desk" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--p-accent-light)" />
            <stop offset="50%" stopColor="var(--p-accent)" />
            <stop offset="100%" stopColor="var(--p-accent-deep)" />
          </linearGradient>
          <linearGradient id="scroll-line-dual-desk" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#141417" />
            <stop offset="50%" stopColor="var(--p-accent)" />
            <stop offset="100%" stopColor="#141417" />
          </linearGradient>
        </defs>

        {/* Ghost Architectural Guide Track */}
        <path
          d={DESKTOP_PRIMARY_SCROLL_PATH}
          stroke="var(--p-accent)"
          strokeWidth={2}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          opacity={isHome ? 0.085 : 0.06}
        />

        {isHome && (
          <path
            d={DESKTOP_SECONDARY_SCROLL_PATH}
            stroke="#141417"
            strokeWidth={1.35}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            opacity={0.045}
          />
        )}

        {/* Soft Vector Glow Halo (Zero Blur Filter!) */}
        <path
          ref={deskHaloRef}
          d={DESKTOP_PRIMARY_SCROLL_PATH}
          pathLength={1}
          stroke="var(--p-accent)"
          strokeWidth={7}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          style={{
            strokeDasharray: 1,
            strokeDashoffset: 0.91,
            opacity: isHome ? 0.13 : 0.09,
          }}
        />

        {/* Primary Live Scroll-Drawn Connected Ink Ribbon */}
        <path
          ref={deskPrimaryRef}
          d={DESKTOP_PRIMARY_SCROLL_PATH}
          pathLength={1}
          stroke="url(#scroll-line-grad-desk)"
          strokeWidth={isHome ? 2.45 : 2.05}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          style={{
            strokeDasharray: 1,
            strokeDashoffset: 0.91,
            opacity: isHome ? 0.56 : 0.42,
          }}
        />

        {/* Secondary Counter-Weaving Connected Thread */}
        <path
          ref={deskSecondaryRef}
          d={DESKTOP_SECONDARY_SCROLL_PATH}
          pathLength={1}
          stroke="url(#scroll-line-dual-desk)"
          strokeWidth={isHome ? 1.75 : 1.35}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          style={{
            strokeDasharray: 1,
            strokeDashoffset: 0.92,
            opacity: isHome ? 0.32 : 0.18,
          }}
        />

        {/* Gutter Milestone Ring Nodes */}
        {DESKTOP_WAYPOINT_NODES.map((node, idx) => (
          <g
            key={idx}
            ref={(el) => {
              deskNodeRefs.current[idx] = el;
            }}
            style={{
              opacity: 0.18,
              transition: "opacity 0.28s ease-out",
            }}
          >
            <circle
              cx={node.cx}
              cy={node.cy}
              r="7"
              fill="var(--p-surface)"
              stroke="var(--p-accent)"
              strokeWidth="1.8"
              vectorEffect="non-scaling-stroke"
            />
            <circle cx={node.cx} cy={node.cy} r="3" fill="var(--p-accent)" />
          </g>
        ))}
      </svg>

      {/* ═══ MOBILE PORTRAIT FULL-DOCUMENT SCROLL-CONNECTED RIBBONS ═══ */}
      <svg
        viewBox="0 0 400 3200"
        preserveAspectRatio="none"
        fill="none"
        className="md:hidden w-full h-full"
      >
        <defs>
          <linearGradient id="scroll-line-grad-mob" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--p-accent-light)" />
            <stop offset="50%" stopColor="var(--p-accent)" />
            <stop offset="100%" stopColor="var(--p-accent-deep)" />
          </linearGradient>
          <linearGradient id="scroll-line-dual-mob" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--p-accent)" />
            <stop offset="52%" stopColor="#141417" />
            <stop offset="100%" stopColor="var(--p-accent-deep)" />
          </linearGradient>
        </defs>

        {/* Mobile Ghost Guide Track */}
        <path
          d={MOBILE_PRIMARY_SCROLL_PATH}
          stroke="var(--p-accent)"
          strokeWidth={1.8}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          opacity={isHome ? 0.1 : 0.065}
        />

        {/* Mobile Soft Vector Halo */}
        <path
          ref={mobHaloRef}
          d={MOBILE_PRIMARY_SCROLL_PATH}
          pathLength={1}
          stroke="var(--p-accent)"
          strokeWidth={5.5}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          style={{
            strokeDasharray: 1,
            strokeDashoffset: 0.91,
            opacity: isHome ? 0.14 : 0.1,
          }}
        />

        {/* Mobile Primary Scroll-Drawn Connected Ribbon */}
        <path
          ref={mobPrimaryRef}
          d={MOBILE_PRIMARY_SCROLL_PATH}
          pathLength={1}
          stroke="url(#scroll-line-grad-mob)"
          strokeWidth={isHome ? 2.2 : 1.85}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          style={{
            strokeDasharray: 1,
            strokeDashoffset: 0.91,
            opacity: isHome ? 0.62 : 0.46,
          }}
        />

        {/* Mobile Secondary Counter-Thread */}
        <path
          ref={mobSecondaryRef}
          d={MOBILE_SECONDARY_SCROLL_PATH}
          pathLength={1}
          stroke="url(#scroll-line-dual-mob)"
          strokeWidth={isHome ? 1.55 : 1.2}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          style={{
            strokeDasharray: 1,
            strokeDashoffset: 0.92,
            opacity: isHome ? 0.34 : 0.2,
          }}
        />

        {/* Mobile Edge Rail Milestone Ring Nodes */}
        {MOBILE_WAYPOINT_NODES.map((node, idx) => (
          <g
            key={idx}
            ref={(el) => {
              mobNodeRefs.current[idx] = el;
            }}
            style={{
              opacity: 0.2,
              transition: "opacity 0.25s ease-out",
            }}
          >
            <circle
              cx={node.cx}
              cy={node.cy}
              r="4.8"
              fill="var(--p-surface)"
              stroke="var(--p-accent)"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
            />
            <circle cx={node.cx} cy={node.cy} r="2.1" fill="var(--p-accent)" />
          </g>
        ))}
      </svg>
    </div>
  );
};

export default ScrollConnectedLines;
