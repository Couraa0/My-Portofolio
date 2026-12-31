import React, { useEffect, useId, useRef, useState } from "react";

export type ConnectorVariant = "s-curve" | "loop" | "converge" | "terminal";

interface ScrollSectionConnectorProps {
  /** Flow direction for s-curve and loop variants */
  direction?: "ltr" | "rtl";
  /**
   * Multi-strand abstract connector geometry:
   * - "s-curve": Braided dual-ribbon S-curve + horizon cross-wing connecting upper & lower cards
   * - "loop": Expressive Apple/Threads cursive double-loop ribbon + counter-braided companion thread
   * - "converge": Dual-card infinity knot merging 2-column cards & branching into the next section
   * - "terminal": Crowned multi-strand convergence plugging the page network into Footer (100% full at bottom)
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

  // 1. Viewport scroll-draw curve (95% vh -> 52% vh)
  const startY = vh * 0.95;
  const endY = vh * 0.52;
  let progress = (startY - rect.top) / Math.max(1, startY - endY);

  // 2. Smoothstep bottom-of-page 100% completion guarantee across final 260px of scroll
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

/**
 * Computes normalized [0..1] scroll-draw progress for the full-page continuous
 * abstract ribbon network inside <main>, starting visibly under the Hero cards
 * and reaching 100% full at the bottom of the page.
 */
function computeNetworkProgress(el: HTMLElement): number {
  const rect = el.getBoundingClientRect();
  const vh = Math.max(1, window.innerHeight);
  const docEl = document.documentElement;
  const scrollTop = window.scrollY || docEl.scrollTop || 0;
  const maxScroll = Math.max(0, docEl.scrollHeight - vh);

  if (maxScroll <= 4 || rect.height <= 120) return 1;

  // Draw smoothly ahead of viewport (82% down the visible screen)
  const drawnInsideMain = vh * 0.82 - rect.top;
  let progress = drawnInsideMain / Math.max(1, rect.height);

  // Guarantee 100% full completion over the final 260px of page scroll
  const remaining = Math.max(0, maxScroll - scrollTop);
  if (remaining <= 260) {
    const t = Math.max(0, Math.min(1, 1 - Math.max(0, remaining - 2) / 258));
    const smoothBottom = t * t * (3 - 2 * t);
    progress = Math.max(progress, smoothBottom);
  }

  return Math.max(0.14, Math.min(1, progress));
}

interface Point2D {
  cx: number;
  cy: number;
}

interface MultiStrandGeometry {
  primary: string;
  secondary: string;
  wing: string;
  starts: Point2D[];
  wings: [Point2D, Point2D];
  knots: Point2D[];
  mid: Point2D;
  ends: Point2D[];
}

// ── DESKTOP MULTI-STRAND ABSTRACT RIBBON BRIDGES (viewBox 0 0 1120 96) ──
// Connects Left Card (x≈240..280), Center Hub (x=560), Right Card (x≈840..880), and Outer Page Rails (x=44 & x=1076)
const DESK_GEOMETRY: Record<string, MultiStrandGeometry> = {
  "s-curve-ltr": {
    primary:
      "M 250 3 C 250 44, 410 18, 520 44 C 555 52, 565 52, 600 44 C 710 18, 870 52, 870 93",
    secondary:
      "M 870 3 C 870 42, 705 74, 588 50 C 556 43, 540 43, 504 52 C 390 80, 250 50, 250 93",
    wing: "M 44 48 C 190 12, 370 84, 560 48 C 750 12, 930 84, 1076 48",
    starts: [
      { cx: 250, cy: 3 },
      { cx: 870, cy: 3 },
    ],
    wings: [
      { cx: 44, cy: 48 },
      { cx: 1076, cy: 48 },
    ],
    knots: [
      { cx: 382, cy: 44 },
      { cx: 738, cy: 52 },
    ],
    mid: { cx: 560, cy: 48 },
    ends: [
      { cx: 250, cy: 93 },
      { cx: 870, cy: 93 },
    ],
  },
  "s-curve-rtl": {
    primary:
      "M 870 3 C 870 44, 710 18, 600 44 C 565 52, 555 52, 520 44 C 410 18, 250 52, 250 93",
    secondary:
      "M 250 3 C 250 42, 415 74, 532 50 C 564 43, 580 43, 616 52 C 730 80, 870 50, 870 93",
    wing: "M 1076 48 C 930 12, 750 84, 560 48 C 370 12, 190 84, 44 48",
    starts: [
      { cx: 870, cy: 3 },
      { cx: 250, cy: 3 },
    ],
    wings: [
      { cx: 44, cy: 48 },
      { cx: 1076, cy: 48 },
    ],
    knots: [
      { cx: 738, cy: 44 },
      { cx: 382, cy: 52 },
    ],
    mid: { cx: 560, cy: 48 },
    ends: [
      { cx: 250, cy: 93 },
      { cx: 870, cy: 93 },
    ],
  },
  "loop-ltr": {
    primary:
      "M 230 3 C 230 48, 385 16, 438 46 C 466 62, 424 78, 410 50 C 394 18, 522 30, 560 48 C 598 66, 726 78, 710 46 C 696 18, 654 34, 682 50 C 735 80, 890 48, 890 93",
    secondary:
      "M 890 3 C 890 44, 735 78, 612 52 C 574 44, 546 44, 508 52 C 385 78, 230 44, 230 93",
    wing: "M 44 52 C 185 84, 380 14, 560 48 C 740 82, 935 12, 1076 44",
    starts: [
      { cx: 230, cy: 3 },
      { cx: 890, cy: 3 },
    ],
    wings: [
      { cx: 44, cy: 52 },
      { cx: 1076, cy: 44 },
    ],
    knots: [
      { cx: 426, cy: 48 },
      { cx: 694, cy: 48 },
    ],
    mid: { cx: 560, cy: 48 },
    ends: [
      { cx: 230, cy: 93 },
      { cx: 890, cy: 93 },
    ],
  },
  "loop-rtl": {
    primary:
      "M 890 3 C 890 48, 735 16, 682 46 C 654 62, 696 78, 710 50 C 726 18, 598 30, 560 48 C 522 66, 394 78, 410 46 C 424 18, 466 34, 438 50 C 385 80, 230 48, 230 93",
    secondary:
      "M 230 3 C 230 44, 385 78, 508 52 C 546 44, 574 44, 612 52 C 735 78, 890 44, 890 93",
    wing: "M 1076 52 C 935 84, 740 14, 560 48 C 380 82, 185 12, 44 44",
    starts: [
      { cx: 890, cy: 3 },
      { cx: 230, cy: 3 },
    ],
    wings: [
      { cx: 44, cy: 44 },
      { cx: 1076, cy: 52 },
    ],
    knots: [
      { cx: 694, cy: 48 },
      { cx: 426, cy: 48 },
    ],
    mid: { cx: 560, cy: 48 },
    ends: [
      { cx: 230, cy: 93 },
      { cx: 890, cy: 93 },
    ],
  },
  converge: {
    primary:
      "M 260 3 C 260 52, 480 18, 560 46 C 586 55, 574 74, 560 66 C 546 58, 554 36, 582 46 C 668 76, 860 46, 860 93",
    secondary:
      "M 860 3 C 860 52, 640 18, 560 46 C 534 55, 546 74, 560 66 C 574 58, 566 36, 538 46 C 452 76, 260 46, 260 93",
    wing: "M 44 46 C 215 14, 390 80, 560 48 C 730 16, 905 82, 1076 46",
    starts: [
      { cx: 260, cy: 3 },
      { cx: 860, cy: 3 },
    ],
    wings: [
      { cx: 44, cy: 46 },
      { cx: 1076, cy: 46 },
    ],
    knots: [
      { cx: 410, cy: 45 },
      { cx: 710, cy: 45 },
    ],
    mid: { cx: 560, cy: 48 },
    ends: [
      { cx: 260, cy: 93 },
      { cx: 560, cy: 93 },
      { cx: 860, cy: 93 },
    ],
  },
  terminal: {
    primary:
      "M 360 3 C 360 46, 470 16, 534 46 C 562 60, 582 34, 560 26 C 538 18, 558 62, 560 76 L 560 93",
    secondary:
      "M 760 3 C 760 46, 650 16, 586 46 C 558 60, 538 34, 560 26 C 582 18, 562 62, 560 76 L 560 93",
    wing: "M 120 26 C 260 72, 430 22, 560 56 C 690 22, 860 72, 1000 26",
    starts: [
      { cx: 360, cy: 3 },
      { cx: 760, cy: 3 },
    ],
    wings: [
      { cx: 120, cy: 26 },
      { cx: 1000, cy: 26 },
    ],
    knots: [
      { cx: 446, cy: 40 },
      { cx: 674, cy: 40 },
    ],
    mid: { cx: 560, cy: 52 },
    ends: [{ cx: 560, cy: 93 }],
  },
};

// ── MOBILE MULTI-STRAND ABSTRACT RIBBON BRIDGES (viewBox 0 0 390 76) ──
// Tailored portrait proportions for 360px-430px smartphones — lively, interconnected, zero text overlap!
const MOB_GEOMETRY: Record<string, MultiStrandGeometry> = {
  "s-curve-ltr": {
    primary:
      "M 74 3 C 74 34, 142 14, 182 35 C 194 41, 200 41, 214 35 C 254 16, 316 40, 316 73",
    secondary:
      "M 316 3 C 316 34, 248 60, 206 40 C 194 34, 188 34, 174 40 C 134 58, 74 38, 74 73",
    wing: "M 10 38 C 72 12, 134 64, 195 38 C 256 12, 318 64, 380 38",
    starts: [
      { cx: 74, cy: 3 },
      { cx: 316, cy: 3 },
    ],
    wings: [
      { cx: 10, cy: 38 },
      { cx: 380, cy: 38 },
    ],
    knots: [
      { cx: 132, cy: 35 },
      { cx: 258, cy: 41 },
    ],
    mid: { cx: 195, cy: 38 },
    ends: [
      { cx: 74, cy: 73 },
      { cx: 316, cy: 73 },
    ],
  },
  "s-curve-rtl": {
    primary:
      "M 316 3 C 316 34, 248 14, 208 35 C 196 41, 190 41, 176 35 C 136 16, 74 40, 74 73",
    secondary:
      "M 74 3 C 74 34, 142 60, 184 40 C 196 34, 202 34, 216 40 C 256 58, 316 38, 316 73",
    wing: "M 380 38 C 318 12, 256 64, 195 38 C 134 12, 72 64, 10 38",
    starts: [
      { cx: 316, cy: 3 },
      { cx: 74, cy: 3 },
    ],
    wings: [
      { cx: 10, cy: 38 },
      { cx: 380, cy: 38 },
    ],
    knots: [
      { cx: 258, cy: 35 },
      { cx: 132, cy: 41 },
    ],
    mid: { cx: 195, cy: 38 },
    ends: [
      { cx: 74, cy: 73 },
      { cx: 316, cy: 73 },
    ],
  },
  "loop-ltr": {
    primary:
      "M 68 3 C 68 36, 134 16, 166 36 C 184 48, 158 60, 150 40 C 142 20, 214 26, 238 40 C 252 48, 228 60, 222 40 C 216 20, 322 36, 322 73",
    secondary:
      "M 322 3 C 322 36, 252 60, 210 40 C 196 34, 194 34, 180 40 C 138 60, 68 36, 68 73",
    wing: "M 10 42 C 74 64, 136 14, 195 38 C 254 62, 316 14, 380 34",
    starts: [
      { cx: 68, cy: 3 },
      { cx: 322, cy: 3 },
    ],
    wings: [
      { cx: 10, cy: 42 },
      { cx: 380, cy: 34 },
    ],
    knots: [
      { cx: 156, cy: 38 },
      { cx: 232, cy: 38 },
    ],
    mid: { cx: 195, cy: 38 },
    ends: [
      { cx: 68, cy: 73 },
      { cx: 322, cy: 73 },
    ],
  },
  "loop-rtl": {
    primary:
      "M 322 3 C 322 36, 256 16, 224 36 C 206 48, 232 60, 240 40 C 248 20, 176 26, 152 40 C 138 48, 162 60, 168 40 C 174 20, 68 36, 68 73",
    secondary:
      "M 68 3 C 68 36, 138 60, 180 40 C 194 34, 196 34, 210 40 C 252 60, 322 36, 322 73",
    wing: "M 380 42 C 316 64, 254 14, 195 38 C 136 62, 74 14, 10 34",
    starts: [
      { cx: 322, cy: 3 },
      { cx: 68, cy: 3 },
    ],
    wings: [
      { cx: 10, cy: 34 },
      { cx: 380, cy: 42 },
    ],
    knots: [
      { cx: 232, cy: 38 },
      { cx: 156, cy: 38 },
    ],
    mid: { cx: 195, cy: 38 },
    ends: [
      { cx: 68, cy: 73 },
      { cx: 322, cy: 73 },
    ],
  },
  converge: {
    primary:
      "M 82 3 C 82 38, 164 16, 195 36 C 212 46, 202 60, 195 52 C 188 44, 194 28, 212 36 C 246 52, 308 38, 308 73",
    secondary:
      "M 308 3 C 308 38, 226 16, 195 36 C 178 46, 188 60, 195 52 C 202 44, 196 28, 178 36 C 144 52, 82 38, 82 73",
    wing: "M 10 38 C 72 14, 134 62, 195 38 C 256 14, 318 62, 380 38",
    starts: [
      { cx: 82, cy: 3 },
      { cx: 308, cy: 3 },
    ],
    wings: [
      { cx: 10, cy: 38 },
      { cx: 380, cy: 38 },
    ],
    knots: [
      { cx: 138, cy: 35 },
      { cx: 252, cy: 35 },
    ],
    mid: { cx: 195, cy: 38 },
    ends: [
      { cx: 82, cy: 73 },
      { cx: 195, cy: 73 },
      { cx: 308, cy: 73 },
    ],
  },
  terminal: {
    primary:
      "M 104 3 C 104 36, 162 14, 186 36 C 200 48, 208 26, 195 20 C 182 14, 194 48, 195 60 L 195 73",
    secondary:
      "M 286 3 C 286 36, 228 14, 204 36 C 190 48, 182 26, 195 20 C 208 14, 196 48, 195 60 L 195 73",
    wing: "M 22 20 C 84 56, 146 18, 195 44 C 244 18, 306 56, 368 20",
    starts: [
      { cx: 104, cy: 3 },
      { cx: 286, cy: 3 },
    ],
    wings: [
      { cx: 22, cy: 20 },
      { cx: 368, cy: 20 },
    ],
    knots: [
      { cx: 146, cy: 31 },
      { cx: 244, cy: 31 },
    ],
    mid: { cx: 195, cy: 42 },
    ends: [{ cx: 195, cy: 73 }],
  },
};

/**
 * Generates continuous, full-page left & right abstract spline rails + companion
 * harmonic strands & card-border docking nodes that weave alongside and behind
 * the opaque Bento cards from the Hero section down into the Terminal Footer port.
 */
function buildContinuousNetworkGeometry(width: number, height: number) {
  const w = Math.max(320, Math.round(width));
  const h = Math.max(360, Math.round(height));
  const isMobile = w < 768;

  const cw = Math.min(w, 1152);
  const pad = w >= 640 ? 24 : 14;
  const cardLeft = (w - cw) / 2 + pad;
  const cardRight = w - cardLeft;
  const innerW = Math.max(200, cardRight - cardLeft);

  const startY = isMobile ? 96 : 114;
  const endY = Math.max(startY + 180, h - 2);
  const usableH = Math.max(160, endY - startY - (isMobile ? 54 : 74));
  const targetCycle = isMobile ? 290 : 390;
  const cycles = Math.max(2, Math.round(usableH / targetCycle));
  const step = usableH / cycles;

  // Outer gutter excursion & safe inward card-underlap
  const leftMargin = Math.max(8, cardLeft);
  const xOutL = isMobile
    ? 3.5
    : Math.max(14, cardLeft - Math.min(82, Math.max(26, leftMargin * 0.76)));
  const xInL = cardLeft + (isMobile ? 22 : 28);

  const xOutR = w - xOutL;
  const xInR = w - xInL;

  // Exact terminal connector origin ports so the full-page rails plug seamlessly into Footer connector!
  const termLeftX = cardLeft + innerW * (isMobile ? 104 / 390 : 360 / 1120);
  const termRightX = cardLeft + innerW * (isMobile ? 286 / 390 : 760 / 1120);

  const leftSegs: string[] = [`M ${xInL.toFixed(1)} ${startY.toFixed(1)}`];
  const leftCompanionSegs: string[] = [`M ${(cardLeft + 8).toFixed(1)} ${startY.toFixed(1)}`];
  const rightSegs: string[] = [`M ${xInR.toFixed(1)} ${startY.toFixed(1)}`];
  const rightCompanionSegs: string[] = [`M ${(cardRight - 8).toFixed(1)} ${startY.toFixed(1)}`];
  const nodes: Array<{ cx: number; cy: number; r: number }> = [];

  for (let i = 0; i < cycles; i++) {
    const y0 = startY + i * step;
    const ym = y0 + step * 0.5;
    const y1 = y0 + step;

    if (i % 2 === 0) {
      // Left: Expressive abstract cursive loop in outer studio margin + card-edge docking
      const loopOuter = xOutL;
      const loopInner = isMobile ? xOutL + 11 : Math.min(cardLeft - 4, xOutL + 26);
      leftSegs.push(
        `C ${(xOutL - 4).toFixed(1)} ${(y0 + step * 0.22).toFixed(1)}, ${loopInner.toFixed(1)} ${(ym - 28).toFixed(1)}, ${loopOuter.toFixed(1)} ${ym.toFixed(1)}`,
        `C ${(loopOuter - 8).toFixed(1)} ${(ym + 24).toFixed(1)}, ${(loopInner + 8).toFixed(1)} ${(ym + 16).toFixed(1)}, ${loopInner.toFixed(1)} ${(ym - 6).toFixed(1)}`,
        `C ${(loopInner - 8).toFixed(1)} ${(ym - 26).toFixed(1)}, ${loopOuter.toFixed(1)} ${(y0 + step * 0.78).toFixed(1)}, ${xInL.toFixed(1)} ${y1.toFixed(1)}`
      );
      leftCompanionSegs.push(
        `C ${(xOutL + 8).toFixed(1)} ${(y0 + step * 0.3).toFixed(1)}, ${(cardLeft + 14).toFixed(1)} ${(y0 + step * 0.68).toFixed(1)}, ${(cardLeft + 6).toFixed(1)} ${y1.toFixed(1)}`
      );

      // Right: Counter-phase wide double-S abstract ribbon wave
      rightSegs.push(
        `C ${(xOutR + 4).toFixed(1)} ${(y0 + step * 0.28).toFixed(1)}, ${(cardRight - 10).toFixed(1)} ${(y0 + step * 0.62).toFixed(1)}, ${xOutR.toFixed(1)} ${(y0 + step * 0.8).toFixed(1)}`,
        `C ${(xOutR - 4).toFixed(1)} ${(y0 + step * 0.92).toFixed(1)}, ${(cardRight - 4).toFixed(1)} ${(y0 + step * 0.96).toFixed(1)}, ${xInR.toFixed(1)} ${y1.toFixed(1)}`
      );
      rightCompanionSegs.push(
        `C ${(xOutR - 10).toFixed(1)} ${(y0 + step * 0.34).toFixed(1)}, ${(xOutR + 2).toFixed(1)} ${(y0 + step * 0.7).toFixed(1)}, ${(cardRight - 6).toFixed(1)} ${y1.toFixed(1)}`
      );

      nodes.push(
        { cx: Number(loopOuter.toFixed(1)), cy: Number(ym.toFixed(1)), r: isMobile ? 3.8 : 5.2 },
        {
          cx: Number((isMobile ? xOutR - 2 : cardRight).toFixed(1)),
          cy: Number((y0 + step * 0.26).toFixed(1)),
          r: isMobile ? 3.4 : 4.6,
        }
      );
    } else {
      // Left: Wide flowing S-ribbon wave
      leftSegs.push(
        `C ${(xOutL - 4).toFixed(1)} ${(y0 + step * 0.28).toFixed(1)}, ${(cardLeft + 10).toFixed(1)} ${(y0 + step * 0.62).toFixed(1)}, ${xOutL.toFixed(1)} ${(y0 + step * 0.8).toFixed(1)}`,
        `C ${(xOutL + 4).toFixed(1)} ${(y0 + step * 0.92).toFixed(1)}, ${(cardLeft + 4).toFixed(1)} ${(y0 + step * 0.96).toFixed(1)}, ${xInL.toFixed(1)} ${y1.toFixed(1)}`
      );
      leftCompanionSegs.push(
        `C ${(xOutL + 10).toFixed(1)} ${(y0 + step * 0.34).toFixed(1)}, ${(xOutL - 2).toFixed(1)} ${(y0 + step * 0.7).toFixed(1)}, ${(cardLeft + 6).toFixed(1)} ${y1.toFixed(1)}`
      );

      // Right: Expressive abstract cursive loop in right studio margin + card-edge docking
      const loopOuterR = xOutR;
      const loopInnerR = isMobile ? xOutR - 11 : Math.max(cardRight + 4, xOutR - 26);
      rightSegs.push(
        `C ${(xOutR + 4).toFixed(1)} ${(y0 + step * 0.22).toFixed(1)}, ${loopInnerR.toFixed(1)} ${(ym - 28).toFixed(1)}, ${loopOuterR.toFixed(1)} ${ym.toFixed(1)}`,
        `C ${(loopOuterR + 8).toFixed(1)} ${(ym + 24).toFixed(1)}, ${(loopInnerR - 8).toFixed(1)} ${(ym + 16).toFixed(1)}, ${loopInnerR.toFixed(1)} ${(ym - 6).toFixed(1)}`,
        `C ${(loopInnerR + 8).toFixed(1)} ${(ym - 26).toFixed(1)}, ${loopOuterR.toFixed(1)} ${(y0 + step * 0.78).toFixed(1)}, ${xInR.toFixed(1)} ${y1.toFixed(1)}`
      );
      rightCompanionSegs.push(
        `C ${(xOutR - 8).toFixed(1)} ${(y0 + step * 0.3).toFixed(1)}, ${(cardRight - 14).toFixed(1)} ${(y0 + step * 0.68).toFixed(1)}, ${(cardRight - 6).toFixed(1)} ${y1.toFixed(1)}`
      );

      nodes.push(
        {
          cx: Number((isMobile ? xOutL + 2 : cardLeft).toFixed(1)),
          cy: Number((y0 + step * 0.26).toFixed(1)),
          r: isMobile ? 3.4 : 4.6,
        },
        { cx: Number(loopOuterR.toFixed(1)), cy: Number(ym.toFixed(1)), r: isMobile ? 3.8 : 5.2 }
      );
    }
  }

  const yTail = startY + cycles * step;
  // Final seamless sweep docking directly into the Terminal Footer Connector's left & right origin sockets
  leftSegs.push(
    `C ${xOutL.toFixed(1)} ${(yTail + (endY - yTail) * 0.5).toFixed(1)}, ${(termLeftX - 40).toFixed(1)} ${(endY - 18).toFixed(1)}, ${termLeftX.toFixed(1)} ${endY.toFixed(1)}`
  );
  leftCompanionSegs.push(
    `C ${(xOutL + 10).toFixed(1)} ${(yTail + (endY - yTail) * 0.45).toFixed(1)}, ${(termLeftX - 24).toFixed(1)} ${(endY - 14).toFixed(1)}, ${termLeftX.toFixed(1)} ${endY.toFixed(1)}`
  );
  rightSegs.push(
    `C ${xOutR.toFixed(1)} ${(yTail + (endY - yTail) * 0.5).toFixed(1)}, ${(termRightX + 40).toFixed(1)} ${(endY - 18).toFixed(1)}, ${termRightX.toFixed(1)} ${endY.toFixed(1)}`
  );
  rightCompanionSegs.push(
    `C ${(xOutR - 10).toFixed(1)} ${(yTail + (endY - yTail) * 0.45).toFixed(1)}, ${(termRightX + 24).toFixed(1)} ${(endY - 14).toFixed(1)}, ${termRightX.toFixed(1)} ${endY.toFixed(1)}`
  );

  return {
    w,
    h,
    isMobile,
    leftPrimary: leftSegs.join(" "),
    leftCompanion: leftCompanionSegs.join(" "),
    rightPrimary: rightSegs.join(" "),
    rightCompanion: rightCompanionSegs.join(" "),
    nodes,
  };
}

/**
 * Full-Page Continuous Interconnected Abstract Ribbon Network (`ScrollRibbonNetwork`).
 * Sits strictly inside `<main>` at `z-0` behind opaque white `.studio-bento-card` surfaces
 * (so it NEVER crosses card text or `<Footer />`), weaving continuous abstract loops and
 * docking nodes from the Hero cards all the way into the Terminal Footer Connector.
 */
export const ScrollRibbonNetwork: React.FC<{ className?: string }> = ({ className = "" }) => {
  const gradId = useId().replace(/:/g, "");
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [dims, setDims] = useState<{ w: number; h: number }>({
    w: typeof window !== "undefined" ? window.innerWidth || 1280 : 1280,
    h: 1600,
  });

  const leftPrimaryRef = useRef<SVGPathElement | null>(null);
  const leftHaloRef = useRef<SVGPathElement | null>(null);
  const leftCompRef = useRef<SVGPathElement | null>(null);
  const rightPrimaryRef = useRef<SVGPathElement | null>(null);
  const rightHaloRef = useRef<SVGPathElement | null>(null);
  const rightCompRef = useRef<SVGPathElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const el = hostRef.current;
    if (!el) return;

    let rafMeasure: number | null = null;
    const measure = () => {
      if (rafMeasure !== null) return;
      rafMeasure = window.requestAnimationFrame(() => {
        rafMeasure = null;
        const target = hostRef.current;
        if (!target) return;
        const nextW = Math.max(320, Math.round(target.clientWidth || window.innerWidth || 1280));
        const nextH = Math.max(420, Math.round(target.clientHeight || 1400));
        setDims((prev) =>
          Math.abs(prev.w - nextW) > 2 || Math.abs(prev.h - nextH) > 8
            ? { w: nextW, h: nextH }
            : prev
        );
      });
    };

    measure();
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(measure);
      ro.observe(el);
    }
    window.addEventListener("resize", measure, { passive: true });
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener("resize", measure);
      if (rafMeasure !== null) window.cancelAnimationFrame(rafMeasure);
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const update = () => {
      const el = hostRef.current;
      if (!el) return;
      const progress = prefersReducedMotion ? 1 : computeNetworkProgress(el);
      const offset = String(1 - progress);

      if (leftPrimaryRef.current) leftPrimaryRef.current.style.strokeDashoffset = offset;
      if (leftHaloRef.current) leftHaloRef.current.style.strokeDashoffset = offset;
      if (leftCompRef.current) leftCompRef.current.style.strokeDashoffset = offset;
      if (rightPrimaryRef.current) rightPrimaryRef.current.style.strokeDashoffset = offset;
      if (rightHaloRef.current) rightHaloRef.current.style.strokeDashoffset = offset;
      if (rightCompRef.current) rightCompRef.current.style.strokeDashoffset = offset;
    };

    update();
    return subscribeScrollBridge(update);
  }, [dims.w, dims.h]);

  const net = buildContinuousNetworkGeometry(dims.w, dims.h);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      data-testid="scroll-ribbon-network"
      className={`pointer-events-none select-none absolute inset-0 z-0 overflow-hidden ${className}`}
    >
      <svg
        viewBox={`0 0 ${net.w} ${net.h}`}
        fill="none"
        className="w-full h-full block"
      >
        <defs>
          <linearGradient id={`net-rail-${gradId}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--p-accent-light)" />
            <stop offset="35%" stopColor="var(--p-accent)" />
            <stop offset="72%" stopColor="var(--p-accent-deep)" />
            <stop offset="100%" stopColor="var(--p-accent)" />
          </linearGradient>
          <linearGradient id={`net-dual-${gradId}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--p-accent)" />
            <stop offset="50%" stopColor="var(--p-obsidian)" />
            <stop offset="100%" stopColor="var(--p-accent-deep)" />
          </linearGradient>
        </defs>

        {/* Subtle Blueprint Guide Tracks */}
        <path
          d={net.leftPrimary}
          stroke="var(--p-accent)"
          strokeWidth={net.isMobile ? "1.2" : "1.5"}
          strokeDasharray="4 6"
          strokeLinecap="round"
          opacity={0.18}
        />
        <path
          d={net.rightPrimary}
          stroke="var(--p-accent)"
          strokeWidth={net.isMobile ? "1.2" : "1.5"}
          strokeDasharray="4 6"
          strokeLinecap="round"
          opacity={0.18}
        />

        {/* Soft Vector Ink Halos (Zero GPU Blur Filter!) */}
        <path
          ref={leftHaloRef}
          d={net.leftPrimary}
          pathLength={1}
          stroke="var(--p-accent)"
          strokeWidth={net.isMobile ? "4.8" : "6.5"}
          strokeLinecap="round"
          style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.11 }}
        />
        <path
          ref={rightHaloRef}
          d={net.rightPrimary}
          pathLength={1}
          stroke="var(--p-accent)"
          strokeWidth={net.isMobile ? "4.8" : "6.5"}
          strokeLinecap="round"
          style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.11 }}
        />

        {/* Braided Companion Counter-Strands */}
        <path
          ref={leftCompRef}
          d={net.leftCompanion}
          pathLength={1}
          stroke={`url(#net-dual-${gradId})`}
          strokeWidth={net.isMobile ? "1.1" : "1.35"}
          strokeLinecap="round"
          style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.34 }}
        />
        <path
          ref={rightCompRef}
          d={net.rightCompanion}
          pathLength={1}
          stroke={`url(#net-dual-${gradId})`}
          strokeWidth={net.isMobile ? "1.1" : "1.35"}
          strokeLinecap="round"
          style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.34 }}
        />

        {/* Primary Continuous Scroll-Drawn Abstract Ribbons */}
        <path
          ref={leftPrimaryRef}
          d={net.leftPrimary}
          pathLength={1}
          stroke={`url(#net-rail-${gradId})`}
          strokeWidth={net.isMobile ? "1.85" : "2.35"}
          strokeLinecap="round"
          style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.72 }}
        />
        <path
          ref={rightPrimaryRef}
          d={net.rightPrimary}
          pathLength={1}
          stroke={`url(#net-rail-${gradId})`}
          strokeWidth={net.isMobile ? "1.85" : "2.35"}
          strokeLinecap="round"
          style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.72 }}
        />

        {/* Loop Junction & Card-Edge Docking Ring Nodes */}
        {net.nodes.map((n, idx) => (
          <g key={idx} opacity={0.78}>
            <circle
              cx={n.cx}
              cy={n.cy}
              r={n.r}
              fill="var(--p-surface)"
              stroke="var(--p-accent)"
              strokeWidth="1.5"
            />
            <circle cx={n.cx} cy={n.cy} r={n.r * 0.42} fill="var(--p-accent)" />
          </g>
        ))}
      </svg>
    </div>
  );
};

/**
 * Rich Multi-Strand Abstract Inter-Section & Card-Docking Ribbon Bridge.
 * Connects both left & right cards above into the section/cards below AND links
 * horizontally into `ScrollRibbonNetwork`'s continuous side rails.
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
  const deskWingRef = useRef<SVGPathElement | null>(null);
  const deskHaloPrimaryRef = useRef<SVGPathElement | null>(null);
  const deskHaloSecondaryRef = useRef<SVGPathElement | null>(null);
  const deskMidRef = useRef<SVGGElement | null>(null);
  const deskEndRef = useRef<SVGGElement | null>(null);

  const mobPrimaryRef = useRef<SVGPathElement | null>(null);
  const mobSecondaryRef = useRef<SVGPathElement | null>(null);
  const mobWingRef = useRef<SVGPathElement | null>(null);
  const mobHaloPrimaryRef = useRef<SVGPathElement | null>(null);
  const mobHaloSecondaryRef = useRef<SVGPathElement | null>(null);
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
      const midReached = progress >= 0.48;
      const endReached = progress >= 0.94;

      if (deskPrimaryRef.current) deskPrimaryRef.current.style.strokeDashoffset = dashOffset;
      if (deskHaloPrimaryRef.current) {
        deskHaloPrimaryRef.current.style.strokeDashoffset = dashOffset;
      }
      if (deskSecondaryRef.current) deskSecondaryRef.current.style.strokeDashoffset = dashOffset;
      if (deskHaloSecondaryRef.current) {
        deskHaloSecondaryRef.current.style.strokeDashoffset = dashOffset;
      }
      if (deskWingRef.current) deskWingRef.current.style.strokeDashoffset = dashOffset;
      if (deskMidRef.current) deskMidRef.current.style.opacity = midReached ? "1" : "0.4";
      if (deskEndRef.current) deskEndRef.current.style.opacity = endReached ? "1" : "0.35";

      if (mobPrimaryRef.current) mobPrimaryRef.current.style.strokeDashoffset = dashOffset;
      if (mobHaloPrimaryRef.current) mobHaloPrimaryRef.current.style.strokeDashoffset = dashOffset;
      if (mobSecondaryRef.current) mobSecondaryRef.current.style.strokeDashoffset = dashOffset;
      if (mobHaloSecondaryRef.current) {
        mobHaloSecondaryRef.current.style.strokeDashoffset = dashOffset;
      }
      if (mobWingRef.current) mobWingRef.current.style.strokeDashoffset = dashOffset;
      if (mobMidRef.current) mobMidRef.current.style.opacity = midReached ? "1" : "0.4";
      if (mobEndRef.current) mobEndRef.current.style.opacity = endReached ? "1" : "0.35";
    };

    update();
    return subscribeScrollBridge(update);
  }, []);

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      data-testid="scroll-section-connector"
      className={`pointer-events-none select-none relative z-[4] container mx-auto px-3.5 sm:px-6 max-w-6xl -my-1.5 sm:-my-2 py-0 ${className}`}
    >
      {/* ═══ DESKTOP MULTI-STRAND ABSTRACT CARD/SECTION CONNECTOR ═══ */}
      <svg
        viewBox="0 0 1120 96"
        fill="none"
        className="hidden sm:block w-full h-[72px] lg:h-[82px] overflow-visible"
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
          <linearGradient
            id={`desk-dual-${gradId}`}
            x1={direction === "rtl" ? "0%" : "100%"}
            y1="0%"
            x2={direction === "rtl" ? "100%" : "0%"}
            y2="100%"
          >
            <stop offset="0%" stopColor="var(--p-accent)" />
            <stop offset="52%" stopColor="var(--p-obsidian)" />
            <stop offset="100%" stopColor="var(--p-accent-deep)" />
          </linearGradient>
        </defs>

        {/* Dotted Architectural Blueprint Guide Tracks */}
        <path
          d={desk.wing}
          stroke="var(--p-accent)"
          strokeWidth="1.2"
          strokeDasharray="3 5"
          strokeLinecap="round"
          opacity={0.2}
        />
        <path
          d={desk.primary}
          stroke="var(--p-accent)"
          strokeWidth="1.5"
          strokeDasharray="4 5"
          strokeLinecap="round"
          opacity={0.25}
        />
        <path
          d={desk.secondary}
          stroke="var(--p-accent)"
          strokeWidth="1.4"
          strokeDasharray="4 5"
          strokeLinecap="round"
          opacity={0.22}
        />

        {/* Soft Vector Ink Halos */}
        <path
          ref={deskHaloPrimaryRef}
          d={desk.primary}
          pathLength={1}
          stroke="var(--p-accent)"
          strokeWidth="7"
          strokeLinecap="round"
          style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.14 }}
        />
        <path
          ref={deskHaloSecondaryRef}
          d={desk.secondary}
          pathLength={1}
          stroke="var(--p-accent)"
          strokeWidth="5"
          strokeLinecap="round"
          style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.09 }}
        />

        {/* Horizon Cross-Wing Spline Connecting into Outer Page Rails */}
        <path
          ref={deskWingRef}
          d={desk.wing}
          pathLength={1}
          stroke="var(--p-accent)"
          strokeWidth="1.4"
          strokeLinecap="round"
          style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.42 }}
        />

        {/* Braided Counter-Flowing Companion Ribbon */}
        <path
          ref={deskSecondaryRef}
          d={desk.secondary}
          pathLength={1}
          stroke={`url(#desk-dual-${gradId})`}
          strokeWidth="1.85"
          strokeLinecap="round"
          style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.64 }}
        />

        {/* Primary Flowing Abstract Accent Ribbon */}
        <path
          ref={deskPrimaryRef}
          d={desk.primary}
          pathLength={1}
          stroke={`url(#desk-conn-${gradId})`}
          strokeWidth="2.5"
          strokeLinecap="round"
          style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.94 }}
        />

        {/* Wing Coupler Nodes (Connects Bridge to Left & Right Page Rails) */}
        {desk.wings.map((pt, i) => (
          <g key={`w-${i}`} opacity={0.72}>
            <circle
              cx={pt.cx}
              cy={pt.cy}
              r="3.8"
              fill="var(--p-surface)"
              stroke="var(--p-accent)"
              strokeWidth="1.5"
            />
            <circle cx={pt.cx} cy={pt.cy} r="1.5" fill="var(--p-accent)" />
          </g>
        ))}

        {/* Top Card-Bottom Origin Sockets */}
        {desk.starts.map((pt, i) => (
          <g key={`s-${i}`}>
            <circle
              cx={pt.cx}
              cy={pt.cy}
              r="5"
              fill="var(--p-surface)"
              stroke="var(--p-accent)"
              strokeWidth="1.9"
            />
            <circle cx={pt.cx} cy={pt.cy} r="2.1" fill="var(--p-accent)" />
          </g>
        ))}

        {/* Secondary Loop Knot Accents + Center Concentric Hub Node */}
        <g ref={deskMidRef} style={{ opacity: 0.4, transition: "opacity 0.22s ease" }}>
          {desk.knots.map((k, i) => (
            <circle
              key={`k-${i}`}
              cx={k.cx}
              cy={k.cy}
              r="3.6"
              fill="var(--p-surface)"
              stroke="var(--p-accent)"
              strokeWidth="1.5"
            />
          ))}
          <circle
            cx={desk.mid.cx}
            cy={desk.mid.cy}
            r="9"
            fill="var(--p-accent)"
            opacity={0.14}
          />
          <circle
            cx={desk.mid.cx}
            cy={desk.mid.cy}
            r="6.2"
            fill="var(--p-surface)"
            stroke="var(--p-accent)"
            strokeWidth="2"
          />
          <circle cx={desk.mid.cx} cy={desk.mid.cy} r="2.7" fill="var(--p-accent)" />
        </g>

        {/* Bottom Card-Top Destination Sockets */}
        <g ref={deskEndRef} style={{ opacity: 0.35, transition: "opacity 0.22s ease" }}>
          {desk.ends.map((pt, i) => (
            <g key={`e-${i}`}>
              <circle
                cx={pt.cx}
                cy={pt.cy}
                r="5"
                fill="var(--p-surface)"
                stroke="var(--p-accent)"
                strokeWidth="1.9"
              />
              <circle cx={pt.cx} cy={pt.cy} r="2.2" fill="var(--p-accent)" />
            </g>
          ))}
        </g>
      </svg>

      {/* ═══ MOBILE MULTI-STRAND ABSTRACT CARD/SECTION CONNECTOR ═══ */}
      <svg
        viewBox="0 0 390 76"
        fill="none"
        className="sm:hidden w-full h-[54px] overflow-visible"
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
          <linearGradient
            id={`mob-dual-${gradId}`}
            x1={direction === "rtl" ? "0%" : "100%"}
            y1="0%"
            x2={direction === "rtl" ? "100%" : "0%"}
            y2="100%"
          >
            <stop offset="0%" stopColor="var(--p-accent)" />
            <stop offset="52%" stopColor="var(--p-obsidian)" />
            <stop offset="100%" stopColor="var(--p-accent-deep)" />
          </linearGradient>
        </defs>

        <path
          d={mob.wing}
          stroke="var(--p-accent)"
          strokeWidth="1.1"
          strokeDasharray="3 4.5"
          strokeLinecap="round"
          opacity={0.2}
        />
        <path
          d={mob.primary}
          stroke="var(--p-accent)"
          strokeWidth="1.4"
          strokeDasharray="3.5 4.5"
          strokeLinecap="round"
          opacity={0.26}
        />
        <path
          d={mob.secondary}
          stroke="var(--p-accent)"
          strokeWidth="1.3"
          strokeDasharray="3.5 4.5"
          strokeLinecap="round"
          opacity={0.22}
        />

        <path
          ref={mobHaloPrimaryRef}
          d={mob.primary}
          pathLength={1}
          stroke="var(--p-accent)"
          strokeWidth="5.8"
          strokeLinecap="round"
          style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.14 }}
        />
        <path
          ref={mobHaloSecondaryRef}
          d={mob.secondary}
          pathLength={1}
          stroke="var(--p-accent)"
          strokeWidth="4.2"
          strokeLinecap="round"
          style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.09 }}
        />

        <path
          ref={mobWingRef}
          d={mob.wing}
          pathLength={1}
          stroke="var(--p-accent)"
          strokeWidth="1.25"
          strokeLinecap="round"
          style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.42 }}
        />

        <path
          ref={mobSecondaryRef}
          d={mob.secondary}
          pathLength={1}
          stroke={`url(#mob-dual-${gradId})`}
          strokeWidth="1.65"
          strokeLinecap="round"
          style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.65 }}
        />

        <path
          ref={mobPrimaryRef}
          d={mob.primary}
          pathLength={1}
          stroke={`url(#mob-conn-${gradId})`}
          strokeWidth="2.2"
          strokeLinecap="round"
          style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.94 }}
        />

        {mob.wings.map((pt, i) => (
          <circle
            key={`mw-${i}`}
            cx={pt.cx}
            cy={pt.cy}
            r="2.8"
            fill="var(--p-surface)"
            stroke="var(--p-accent)"
            strokeWidth="1.4"
            opacity={0.75}
          />
        ))}

        {mob.starts.map((pt, i) => (
          <g key={`ms-${i}`}>
            <circle
              cx={pt.cx}
              cy={pt.cy}
              r="4.1"
              fill="var(--p-surface)"
              stroke="var(--p-accent)"
              strokeWidth="1.7"
            />
            <circle cx={pt.cx} cy={pt.cy} r="1.7" fill="var(--p-accent)" />
          </g>
        ))}

        <g ref={mobMidRef} style={{ opacity: 0.4, transition: "opacity 0.22s ease" }}>
          {mob.knots.map((k, i) => (
            <circle
              key={`mk-${i}`}
              cx={k.cx}
              cy={k.cy}
              r="3"
              fill="var(--p-surface)"
              stroke="var(--p-accent)"
              strokeWidth="1.3"
            />
          ))}
          <circle
            cx={mob.mid.cx}
            cy={mob.mid.cy}
            r="7.4"
            fill="var(--p-accent)"
            opacity={0.14}
          />
          <circle
            cx={mob.mid.cx}
            cy={mob.mid.cy}
            r="5.2"
            fill="var(--p-surface)"
            stroke="var(--p-accent)"
            strokeWidth="1.7"
          />
          <circle cx={mob.mid.cx} cy={mob.mid.cy} r="2.2" fill="var(--p-accent)" />
        </g>

        <g ref={mobEndRef} style={{ opacity: 0.35, transition: "opacity 0.22s ease" }}>
          {mob.ends.map((pt, i) => (
            <g key={`me-${i}`}>
              <circle
                cx={pt.cx}
                cy={pt.cy}
                r="4.1"
                fill="var(--p-surface)"
                stroke="var(--p-accent)"
                strokeWidth="1.7"
              />
              <circle cx={pt.cx} cy={pt.cy} r="1.8" fill="var(--p-accent)" />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
};

/**
 * Multi-Synapse Card-to-Card Paired Connector for 2-Column Bento Grids:
 * - Desktop (`lg`): Triple-synapse abstract circuit bridge spanning the 20px horizontal
 *   gutter between Left Card and Right Card with 6 card-border docking sockets!
 * - Mobile (`< lg`): Scroll-drawn braided dual-ribbon wave bridge right between the
 *   stacked upper card and lower card!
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
  const mobSecondaryRef = useRef<SVGPathElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || hideMobileStem) return;
    const update = () => {
      const el = mobWrapperRef.current;
      if (!el) return;
      const p = computeConnectorProgress(el);
      const offset = String(1 - p);
      if (mobPrimaryRef.current) mobPrimaryRef.current.style.strokeDashoffset = offset;
      if (mobSecondaryRef.current) mobSecondaryRef.current.style.strokeDashoffset = offset;
    };
    update();
    return subscribeScrollBridge(update);
  }, [hideMobileStem]);

  return (
    <>
      {/* Desktop Triple-Synapse Horizontal Card-to-Card Gutter Coupler */}
      <div
        aria-hidden="true"
        data-testid="card-pair-connector-desktop"
        style={{ left: desktopLeftCalc || `${desktopSplitPct}%` }}
        className="hidden lg:flex pointer-events-none select-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 z-[12] items-center justify-center"
      >
        <svg width="36" height="164" viewBox="0 0 36 164" fill="none" className="overflow-visible">
          {/* Vertical Spine Connecting All 3 Synapses Inside the Gutter */}
          <path
            d="M 18 18 C 12 48, 24 64, 18 82 C 12 100, 24 116, 18 146"
            stroke="var(--p-accent)"
            strokeWidth="1.5"
            strokeDasharray="3 4"
            strokeLinecap="round"
            opacity={0.42}
          />
          {/* Upper Abstract Curved Synapse (Left Card <-> Center Knot <-> Right Card) */}
          <path
            d="M 5 26 C 14 26, 15 62, 18 82 C 21 62, 22 26, 31 26"
            stroke="var(--p-accent)"
            strokeWidth="1.75"
            strokeLinecap="round"
            opacity={0.78}
          />
          {/* Lower Abstract Inverted Synapse */}
          <path
            d="M 5 138 C 14 138, 15 102, 18 82 C 21 102, 22 138, 31 138"
            stroke="var(--p-accent)"
            strokeWidth="1.75"
            strokeLinecap="round"
            opacity={0.78}
          />
          {/* Center Primary Glowing Horizontal Card Coupler */}
          <line
            x1="4"
            y1="82"
            x2="32"
            y2="82"
            stroke="var(--p-accent)"
            strokeWidth="5.5"
            strokeLinecap="round"
            opacity={0.18}
          />
          <line
            x1="4"
            y1="82"
            x2="32"
            y2="82"
            stroke="var(--p-accent)"
            strokeWidth="2.3"
            strokeLinecap="round"
          />

          {/* 6 Card-Border Docking Sockets */}
          {[
            { cx: 5, cy: 26, r: 3.3 },
            { cx: 31, cy: 26, r: 3.3 },
            { cx: 4, cy: 82, r: 4.1 },
            { cx: 32, cy: 82, r: 4.1 },
            { cx: 5, cy: 138, r: 3.3 },
            { cx: 31, cy: 138, r: 3.3 },
          ].map((pt, idx) => (
            <g key={idx}>
              <circle
                cx={pt.cx}
                cy={pt.cy}
                r={pt.r}
                fill="var(--p-surface)"
                stroke="var(--p-accent)"
                strokeWidth="1.7"
              />
              <circle cx={pt.cx} cy={pt.cy} r={pt.r * 0.42} fill="var(--p-accent)" />
            </g>
          ))}

          {/* Center Concentric Hub Knot */}
          <circle
            cx="18"
            cy="82"
            r="5.4"
            fill="var(--p-surface)"
            stroke="var(--p-accent)"
            strokeWidth="1.9"
          />
          <circle cx="18" cy="82" r="2.3" fill="var(--p-accent)" />
        </svg>
      </div>

      {/* Mobile Stacked Card-to-Card Braided Dual-Ribbon Wave Bridge */}
      {!hideMobileStem && (
        <div
          ref={mobWrapperRef}
          aria-hidden="true"
          data-testid="card-pair-connector-mobile"
          className="lg:hidden col-span-1 pointer-events-none select-none flex items-center justify-center -my-2 py-0 relative z-[4]"
        >
          <svg
            viewBox="0 0 340 46"
            fill="none"
            className="w-full max-w-[320px] h-9 overflow-visible"
          >
            <defs>
              <linearGradient id={`cp-mob-${gradId}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--p-accent-light)" />
                <stop offset="50%" stopColor="var(--p-accent)" />
                <stop offset="100%" stopColor="var(--p-accent-deep)" />
              </linearGradient>
            </defs>

            <path
              d="M 86 3 C 86 24, 144 12, 170 23 C 196 34, 254 22, 254 43"
              stroke="var(--p-accent)"
              strokeWidth="1.35"
              strokeDasharray="3 4"
              strokeLinecap="round"
              opacity={0.28}
            />
            <path
              d="M 254 3 C 254 24, 196 12, 170 23 C 144 34, 86 22, 86 43"
              stroke="var(--p-accent)"
              strokeWidth="1.35"
              strokeDasharray="3 4"
              strokeLinecap="round"
              opacity={0.25}
            />

            <path
              ref={mobSecondaryRef}
              d="M 254 3 C 254 24, 196 12, 170 23 C 144 34, 86 22, 86 43"
              pathLength={1}
              stroke="var(--p-accent)"
              strokeWidth="1.7"
              strokeLinecap="round"
              style={{ strokeDasharray: 1, strokeDashoffset: 0, opacity: 0.65 }}
            />
            <path
              ref={mobPrimaryRef}
              d="M 86 3 C 86 24, 144 12, 170 23 C 196 34, 254 22, 254 43"
              pathLength={1}
              stroke={`url(#cp-mob-${gradId})`}
              strokeWidth="2.15"
              strokeLinecap="round"
              style={{ strokeDasharray: 1, strokeDashoffset: 0, opacity: 0.94 }}
            />

            {[
              { cx: 86, cy: 3 },
              { cx: 254, cy: 3 },
              { cx: 86, cy: 43 },
              { cx: 254, cy: 43 },
            ].map((pt, i) => (
              <g key={i}>
                <circle
                  cx={pt.cx}
                  cy={pt.cy}
                  r="3.6"
                  fill="var(--p-surface)"
                  stroke="var(--p-accent)"
                  strokeWidth="1.6"
                />
                <circle cx={pt.cx} cy={pt.cy} r="1.5" fill="var(--p-accent)" />
              </g>
            ))}

            <circle
              cx="170"
              cy="23"
              r="4.8"
              fill="var(--p-surface)"
              stroke="var(--p-accent)"
              strokeWidth="1.7"
            />
            <circle cx="170" cy="23" r="2.1" fill="var(--p-accent)" />
          </svg>
        </div>
      )}
    </>
  );
};

/**
 * Behind-Grid Abstract Card-to-Card Mesh (`CardGridCircuit`).
 * Place inside a `relative` wrapper right behind a CSS Grid (`relative z-[2]`) of
 * opaque `.studio-bento-card` items. The flowing abstract curves & junction nodes
 * appear strictly in the `10px-20px` gaps between neighboring cards on both Desktop
 * and Mobile, wiring every card in the grid to its neighbors with zero text overlap!
 */
export const CardGridCircuit: React.FC<{
  /** Use compact single-band geometry for single-row 2/3/4-card grids (e.g. Stats / Education) */
  compact?: boolean;
  className?: string;
}> = ({ compact = false, className = "" }) => {
  const gradId = useId().replace(/:/g, "");
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const deskRef1 = useRef<SVGPathElement | null>(null);
  const deskRef2 = useRef<SVGPathElement | null>(null);
  const deskRef3 = useRef<SVGPathElement | null>(null);
  const mobRef1 = useRef<SVGPathElement | null>(null);
  const mobRef2 = useRef<SVGPathElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const update = () => {
      const el = wrapperRef.current;
      if (!el) return;
      const p = prefersReducedMotion ? 1 : computeConnectorProgress(el);
      const offset = String(1 - p);

      if (deskRef1.current) deskRef1.current.style.strokeDashoffset = offset;
      if (deskRef2.current) deskRef2.current.style.strokeDashoffset = offset;
      if (deskRef3.current) deskRef3.current.style.strokeDashoffset = offset;
      if (mobRef1.current) mobRef1.current.style.strokeDashoffset = offset;
      if (mobRef2.current) mobRef2.current.style.strokeDashoffset = offset;
    };

    update();
    return subscribeScrollBridge(update);
  }, []);

  const deskWaveA = compact
    ? "M 40 50 C 260 12, 420 88, 540 50 C 660 12, 820 88, 1040 50"
    : "M 40 58 C 240 16, 410 112, 540 68 C 670 24, 840 118, 1040 58 C 960 156, 740 198, 540 180 C 340 162, 140 210, 40 298 C 260 342, 430 256, 540 298 C 650 340, 840 256, 1040 302";

  const deskWaveB = compact
    ? "M 40 50 C 260 88, 420 12, 540 50 C 660 88, 820 12, 1040 50"
    : "M 1040 58 C 840 16, 670 112, 540 68 C 410 24, 240 118, 40 58 C 120 156, 340 198, 540 180 C 740 162, 940 210, 1040 298";

  const deskCross = compact
    ? "M 270 8 L 270 92 M 540 8 L 540 92 M 810 8 L 810 92"
    : "M 270 18 C 292 120, 248 240, 270 342 M 540 18 C 516 120, 564 240, 540 342 M 810 18 C 832 120, 788 240, 810 342";

  const mobWaveA = compact
    ? "M 24 44 C 110 14, 250 74, 336 44 C 250 118, 110 118, 24 156 C 110 186, 250 126, 336 156"
    : "M 24 38 C 120 12, 240 86, 336 48 C 280 126, 80 146, 24 198 C 120 246, 240 174, 336 214 C 280 288, 80 310, 24 368 C 120 398, 240 344, 336 378";

  const mobWaveB = compact
    ? "M 180 8 C 166 64, 194 136, 180 192"
    : "M 180 12 C 160 110, 200 205, 180 300 C 164 350, 192 385, 180 408 M 336 38 C 240 12, 120 86, 24 48";

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      data-testid="card-grid-circuit"
      className={`pointer-events-none select-none absolute inset-1.5 sm:inset-2.5 z-0 overflow-visible ${className}`}
    >
      {/* Desktop Multi-Column Inter-Card Spline Mesh */}
      <svg
        viewBox={compact ? "0 0 1080 100" : "0 0 1080 360"}
        preserveAspectRatio="none"
        fill="none"
        className="hidden sm:block w-full h-full overflow-visible"
      >
        <defs>
          <linearGradient id={`grid-desk-${gradId}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--p-accent-light)" />
            <stop offset="50%" stopColor="var(--p-accent)" />
            <stop offset="100%" stopColor="var(--p-accent-deep)" />
          </linearGradient>
        </defs>

        <path
          d={deskWaveA}
          stroke="var(--p-accent)"
          strokeWidth="1.4"
          strokeDasharray="4 5"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          opacity={0.26}
        />
        <path
          d={deskCross}
          stroke="var(--p-accent)"
          strokeWidth="1.3"
          strokeDasharray="3 5"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          opacity={0.24}
        />

        <path
          ref={deskRef2}
          d={deskWaveB}
          pathLength={1}
          stroke="var(--p-accent)"
          strokeWidth="1.75"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.56 }}
        />
        <path
          ref={deskRef3}
          d={deskCross}
          pathLength={1}
          stroke="var(--p-accent)"
          strokeWidth="1.65"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.5 }}
        />
        <path
          ref={deskRef1}
          d={deskWaveA}
          pathLength={1}
          stroke={`url(#grid-desk-${gradId})`}
          strokeWidth="2.35"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.88 }}
        />
      </svg>

      {/* Mobile 2-Column / Stacked Inter-Card Spline Mesh */}
      <svg
        viewBox={compact ? "0 0 360 200" : "0 0 360 420"}
        preserveAspectRatio="none"
        fill="none"
        className="sm:hidden w-full h-full overflow-visible"
      >
        <defs>
          <linearGradient id={`grid-mob-${gradId}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--p-accent-light)" />
            <stop offset="50%" stopColor="var(--p-accent)" />
            <stop offset="100%" stopColor="var(--p-accent-deep)" />
          </linearGradient>
        </defs>

        <path
          d={mobWaveA}
          stroke="var(--p-accent)"
          strokeWidth="1.35"
          strokeDasharray="3.5 4.5"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          opacity={0.28}
        />
        <path
          ref={mobRef2}
          d={mobWaveB}
          pathLength={1}
          stroke="var(--p-accent)"
          strokeWidth="1.7"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.62 }}
        />
        <path
          ref={mobRef1}
          d={mobWaveA}
          pathLength={1}
          stroke={`url(#grid-mob-${gradId})`}
          strokeWidth="2.2"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0.9 }}
        />
      </svg>
    </div>
  );
};

export default ScrollSectionConnector;
