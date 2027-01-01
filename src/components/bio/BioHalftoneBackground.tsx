import { useStudioAccent, type StudioAccent } from "@/lib/studioAccent";

interface BioHalftoneBackgroundProps {
  isDark?: boolean;
}

const THEME_BG_PALETTES: Record<
  StudioAccent,
  {
    base: string;
    orbTop: string;
    orbBottom: string;
    orbMid: string;
    dot: string;
    grid: string;
    stroke: string;
    accentStroke: string;
  }
> = {
  sky: {
    base: "linear-gradient(155deg, #f0f8ff 0%, #f5f9fc 42%, #eef4ff 100%)",
    orbTop: "radial-gradient(circle, rgba(56, 189, 248, 0.26) 0%, rgba(14, 165, 233, 0.08) 45%, transparent 72%)",
    orbBottom: "radial-gradient(circle, rgba(99, 102, 241, 0.16) 0%, rgba(14, 165, 233, 0.1) 42%, transparent 72%)",
    orbMid: "radial-gradient(circle, rgba(186, 230, 253, 0.38) 0%, transparent 65%)",
    dot: "rgba(14, 165, 233, 0.16)",
    grid: "rgba(14, 165, 233, 0.075)",
    stroke: "rgba(2, 132, 199, 0.14)",
    accentStroke: "rgba(56, 189, 248, 0.22)",
  },
  coral: {
    base: "linear-gradient(155deg, #fff5f0 0%, #fbf7f4 45%, #fff0e6 100%)",
    orbTop: "radial-gradient(circle, rgba(255, 116, 72, 0.24) 0%, rgba(255, 87, 36, 0.08) 45%, transparent 72%)",
    orbBottom: "radial-gradient(circle, rgba(251, 191, 36, 0.22) 0%, rgba(255, 87, 36, 0.08) 44%, transparent 72%)",
    orbMid: "radial-gradient(circle, rgba(254, 215, 170, 0.36) 0%, transparent 65%)",
    dot: "rgba(234, 88, 12, 0.14)",
    grid: "rgba(255, 87, 36, 0.07)",
    stroke: "rgba(234, 88, 12, 0.13)",
    accentStroke: "rgba(251, 146, 60, 0.22)",
  },
  lime: {
    base: "linear-gradient(155deg, #f4fde8 0%, #f7faf4 46%, #ecfdf0 100%)",
    orbTop: "radial-gradient(circle, rgba(163, 230, 53, 0.28) 0%, rgba(132, 204, 22, 0.09) 46%, transparent 72%)",
    orbBottom: "radial-gradient(circle, rgba(52, 211, 153, 0.18) 0%, rgba(132, 204, 22, 0.09) 44%, transparent 72%)",
    orbMid: "radial-gradient(circle, rgba(217, 249, 157, 0.38) 0%, transparent 65%)",
    dot: "rgba(101, 163, 13, 0.16)",
    grid: "rgba(132, 204, 22, 0.08)",
    stroke: "rgba(101, 163, 13, 0.14)",
    accentStroke: "rgba(132, 204, 22, 0.24)",
  },
};

export function BioHalftoneBackground({ isDark = false }: BioHalftoneBackgroundProps) {
  const { accent } = useStudioAccent();
  const palette = THEME_BG_PALETTES[accent];

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0 transition-colors duration-500"
      aria-hidden="true"
      style={{
        background: isDark ? "#0e0f13" : palette.base,
      }}
    >
      {/* Ambient Drifting Soft Mesh Auras (GPU transform-only, zero blur filter repaint) */}
      <div
        className="bio-aura-drift-a absolute -top-28 -left-24 w-[78vw] max-w-[680px] aspect-square rounded-full"
        style={{ background: palette.orbTop }}
      />
      <div
        className="bio-aura-drift-b absolute -bottom-32 -right-24 w-[82vw] max-w-[740px] aspect-square rounded-full"
        style={{ background: palette.orbBottom }}
      />
      <div
        className="hidden sm:block absolute top-[32%] left-1/2 -translate-x-1/2 w-[620px] h-[380px] rounded-full opacity-70"
        style={{ background: palette.orbMid }}
      />

      {/* Architectural Dot Grid + Subtle Blueprint Crosshair Lines */}
      <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern
            id={`bio-dots-${accent}`}
            width="28"
            height="28"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="14" cy="14" r="1.25" fill={palette.dot} />
          </pattern>
          <pattern
            id={`bio-grid-${accent}`}
            width="112"
            height="112"
            patternUnits="userSpaceOnUse"
          >
            <path d="M 112 0 L 0 0 0 112" fill="none" stroke={palette.grid} strokeWidth="1" />
            <path d="M 52 56 H 60 M 56 52 V 60" stroke={palette.accentStroke} strokeWidth="1" strokeLinecap="round" />
          </pattern>
          <radialGradient id="bio-grid-mask" cx="50%" cy="46%" r="65%">
            <stop offset="0%" stopColor="white" stopOpacity="0.95" />
            <stop offset="72%" stopColor="white" stopOpacity="0.55" />
            <stop offset="100%" stopColor="white" stopOpacity="0.2" />
          </radialGradient>
          <mask id="bio-soft-mask">
            <rect width="100%" height="100%" fill="url(#bio-grid-mask)" />
          </mask>
        </defs>

        <g mask="url(#bio-soft-mask)">
          <rect width="100%" height="100%" fill={`url(#bio-grid-${accent})`} />
          <rect width="100%" height="100%" fill={`url(#bio-dots-${accent})`} />
        </g>

        {/* Theme-Specific Subtle Corner Geometry */}
        {accent === "sky" && (
          <g fill="none">
            <circle cx="6%" cy="10%" r="130" stroke={palette.stroke} strokeWidth="1.2" strokeDasharray="6 6" />
            <circle cx="6%" cy="10%" r="205" stroke={palette.accentStroke} strokeWidth="1" />
            <circle cx="6%" cy="10%" r="285" stroke={palette.stroke} strokeWidth="0.9" opacity="0.55" />
            <circle cx="94%" cy="88%" r="175" stroke={palette.stroke} strokeWidth="1.1" strokeDasharray="8 6" />
            <circle cx="94%" cy="88%" r="255" stroke={palette.accentStroke} strokeWidth="1" />
          </g>
        )}

        {accent === "coral" && (
          <g fill="none">
            <circle cx="92%" cy="10%" r="150" stroke={palette.accentStroke} strokeWidth="1.2" />
            <circle cx="92%" cy="10%" r="230" stroke={palette.stroke} strokeWidth="1" strokeDasharray="5 7" />
            <line x1="78%" y1="0" x2="100%" y2="28%" stroke={palette.stroke} strokeWidth="1" opacity="0.5" />
            <line x1="68%" y1="0" x2="100%" y2="42%" stroke={palette.accentStroke} strokeWidth="0.9" opacity="0.4" />
            <circle cx="8%" cy="90%" r="190" stroke={palette.accentStroke} strokeWidth="1.2" strokeDasharray="10 6" />
            <circle cx="8%" cy="90%" r="270" stroke={palette.stroke} strokeWidth="1" opacity="0.7" />
          </g>
        )}

        {accent === "lime" && (
          <g fill="none">
            <rect
              x="4%"
              y="6%"
              width="140"
              height="140"
              rx="32"
              transform="rotate(14 100 100)"
              stroke={palette.accentStroke}
              strokeWidth="1.2"
            />
            <rect
              x="7%"
              y="9%"
              width="190"
              height="190"
              rx="40"
              transform="rotate(22 140 140)"
              stroke={palette.stroke}
              strokeWidth="1"
              strokeDasharray="6 6"
            />
            <circle cx="90%" cy="84%" r="165" stroke={palette.accentStroke} strokeWidth="1.2" />
            <circle cx="90%" cy="84%" r="235" stroke={palette.stroke} strokeWidth="1" strokeDasharray="4 6" />
          </g>
        )}
      </svg>

      {/* Theme-matched bottom horizon ribbon (SVG viewBox — zero % path errors) */}
      {accent === "sky" && (
        <svg
          className="absolute inset-x-0 bottom-0 w-full h-36 sm:h-48 opacity-65"
          viewBox="0 0 1440 200"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0 110 C280 55, 560 155, 860 105 C1120 62, 1300 95, 1440 72 L1440 200 L0 200 Z"
            fill="rgba(56, 189, 248, 0.08)"
          />
          <path
            d="M0 132 C320 90, 620 170, 960 118 C1180 86, 1330 120, 1440 104"
            fill="none"
            stroke="rgba(14, 165, 233, 0.2)"
            strokeWidth="1.5"
          />
        </svg>
      )}
      {accent === "coral" && (
        <svg
          className="absolute inset-x-0 bottom-0 w-full h-36 sm:h-48 opacity-65"
          viewBox="0 0 1440 200"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0 145 Q720 40 1440 145 L1440 200 L0 200 Z"
            fill="rgba(255, 116, 72, 0.075)"
          />
          <path
            d="M0 155 Q720 62 1440 155"
            fill="none"
            stroke="rgba(234, 88, 12, 0.18)"
            strokeWidth="1.4"
          />
        </svg>
      )}
      {accent === "lime" && (
        <svg
          className="absolute inset-x-0 bottom-0 w-full h-36 sm:h-48 opacity-65"
          viewBox="0 0 1440 200"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0 160 L360 95 L720 138 L1080 82 L1440 128 L1440 200 L0 200 Z"
            fill="rgba(132, 204, 22, 0.075)"
          />
          <path
            d="M0 160 L360 95 L720 138 L1080 82 L1440 128"
            fill="none"
            stroke="rgba(101, 163, 13, 0.2)"
            strokeWidth="1.4"
          />
        </svg>
      )}

      {/* Soft top edge highlight strip */}
      <div
        className="absolute inset-x-0 top-0 h-32 opacity-70"
        style={{
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.55) 0%, transparent 100%)",
        }}
      />
    </div>
  );
}
