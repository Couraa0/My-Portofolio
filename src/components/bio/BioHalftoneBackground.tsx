interface BioHalftoneBackgroundProps {
  isDark: boolean;
}

export function BioHalftoneBackground({ isDark }: BioHalftoneBackgroundProps) {
  const lightDot = isDark ? "#1e5ea8" : "#67d7ff";
  const deepDot = isDark ? "#113766" : "#0b93d6";
  const softDot = isDark ? "#226bbf" : "#40c5fa";
  const lineTone = isDark ? "#38bdf8" : "#ffffff";
  const crossTone = isDark ? "#7dd3fc" : "#e0f2fe";

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
      aria-hidden="true"
    >
      {/* Ambient Depth Gradient Wash */}
      <div
        className="absolute inset-0"
        style={{
          background: isDark
            ? "radial-gradient(circle at 14% 12%, rgba(14, 165, 233, 0.22) 0%, transparent 45%), radial-gradient(circle at 86% 20%, rgba(99, 102, 241, 0.2) 0%, transparent 48%), radial-gradient(circle at 50% 88%, rgba(6, 182, 212, 0.16) 0%, transparent 52%)"
            : "radial-gradient(circle at 14% 12%, rgba(255, 255, 255, 0.24) 0%, transparent 45%), radial-gradient(circle at 86% 24%, rgba(37, 99, 235, 0.22) 0%, transparent 48%), radial-gradient(circle at 50% 90%, rgba(14, 116, 144, 0.18) 0%, transparent 52%)",
        }}
      />

      {/* Full-Canvas Architectural Blueprint + Geometric Micro-Motif Layer */}
      <svg
        className="absolute inset-0 w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* 1. Isometric Diamond + Plus Reticle Tile (Visible across Mobile & Desktop center) */}
          <pattern
            id="bio-motif-grid"
            width="64"
            height="64"
            patternUnits="userSpaceOnUse"
          >
            {/* Subtle micro dot grid */}
            <circle cx="16" cy="16" r="1.2" fill={lineTone} opacity={isDark ? "0.14" : "0.22"} />
            <circle cx="48" cy="16" r="1.2" fill={lineTone} opacity={isDark ? "0.14" : "0.22"} />
            <circle cx="16" cy="48" r="1.2" fill={lineTone} opacity={isDark ? "0.14" : "0.22"} />
            <circle cx="48" cy="48" r="1.2" fill={lineTone} opacity={isDark ? "0.14" : "0.22"} />

            {/* Crisp '+' crosshair accent */}
            <path
              d="M32 27.5V36.5M27.5 32H36.5"
              stroke={crossTone}
              strokeWidth="1.25"
              strokeLinecap="round"
              opacity={isDark ? "0.22" : "0.3"}
            />

            {/* Subtle rotated diamond frame */}
            <polygon
              points="32,8 56,32 32,56 8,32"
              fill="none"
              stroke={lineTone}
              strokeWidth="0.75"
              strokeDasharray="3 5"
              opacity={isDark ? "0.1" : "0.16"}
            />
          </pattern>

          {/* 2. Fine Diagonal Tech Mesh */}
          <pattern
            id="bio-diagonal-mesh"
            width="20"
            height="20"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(35)"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="20"
              stroke={lineTone}
              strokeWidth="0.8"
              opacity={isDark ? "0.06" : "0.1"}
            />
          </pattern>
        </defs>

        <rect width="100%" height="100%" fill="url(#bio-motif-grid)" />
        <rect width="100%" height="100%" fill="url(#bio-diagonal-mesh)" />
      </svg>

      {/* Organic Halftone Blobs, Topographic Contour Rings & Geometric Accents */}
      <svg
        className="relative w-full h-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Fine halftone dot grid */}
          <pattern
            id="halftone-fine"
            width="10"
            height="10"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(24)"
          >
            <circle cx="5" cy="5" r="2.1" fill={lightDot} opacity="0.58" />
          </pattern>

          {/* Medium halftone dot grid */}
          <pattern
            id="halftone-medium"
            width="12"
            height="12"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-18)"
          >
            <circle cx="6" cy="6" r="3" fill={deepDot} opacity="0.4" />
          </pattern>

          {/* Bold stipple dot grid */}
          <pattern
            id="halftone-bold"
            width="14"
            height="14"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(12)"
          >
            <circle cx="7" cy="7" r="3.9" fill={lightDot} opacity="0.52" />
          </pattern>

          {/* Soft accent halftone */}
          <pattern
            id="halftone-soft"
            width="9"
            height="9"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(40)"
          >
            <circle cx="4.5" cy="4.5" r="1.8" fill={softDot} opacity="0.68" />
          </pattern>

          {/* Concentric ring stripe pattern */}
          <pattern
            id="stripe-accent"
            width="10"
            height="10"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-32)"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="10"
              stroke={lineTone}
              strokeWidth="2.2"
              opacity={isDark ? "0.14" : "0.24"}
            />
          </pattern>
        </defs>

        {/* Top-left organic halftone wave + contour rings */}
        <path
          d="M-60,-40 C180,-20 260,120 190,260 C130,380 -20,340 -80,430 Z"
          fill="url(#halftone-bold)"
        />
        <path
          d="M140,-30 C320,10 410,140 310,270 C220,390 100,260 60,150 Z"
          fill="url(#halftone-medium)"
        />
        <g stroke={lineTone} fill="none" opacity={isDark ? "0.14" : "0.24"}>
          <circle cx="95" cy="95" r="115" strokeWidth="1.2" strokeDasharray="6 6" />
          <circle cx="95" cy="95" r="165" strokeWidth="1" />
          <circle cx="95" cy="95" r="220" strokeWidth="0.9" strokeDasharray="2 8" />
        </g>

        {/* Top-right sweeping halftone cluster + geometric rings */}
        <path
          d="M1040,-40 C1180,40 1290,20 1480,140 L1480,420 C1280,380 1160,260 1080,140 C1020,50 960,10 1040,-40 Z"
          fill="url(#halftone-bold)"
        />
        <circle cx="1220" cy="180" r="190" fill="url(#halftone-fine)" />
        <circle cx="1275" cy="145" r="125" fill="url(#stripe-accent)" />
        <g stroke={lineTone} fill="none" opacity={isDark ? "0.16" : "0.26"}>
          <circle cx="1310" cy="130" r="145" strokeWidth="1.2" />
          <circle cx="1310" cy="130" r="205" strokeWidth="1" strokeDasharray="8 6" />
          <circle cx="1310" cy="130" r="265" strokeWidth="0.9" />
        </g>

        {/* Flowing Topographic Wave Ribbons across the Center (visible on Mobile too!) */}
        <g
          fill="none"
          stroke={lineTone}
          strokeLinecap="round"
          opacity={isDark ? "0.13" : "0.22"}
        >
          <path
            d="M-60,310 C220,230 420,390 720,320 C1020,250 1220,390 1500,300"
            strokeWidth="1.5"
          />
          <path
            d="M-60,340 C220,260 420,420 720,350 C1020,280 1220,420 1500,330"
            strokeWidth="1.1"
            strokeDasharray="6 6"
          />
          <path
            d="M-60,620 C240,540 460,690 760,610 C1040,535 1240,670 1500,590"
            strokeWidth="1.4"
          />
          <path
            d="M-60,652 C240,572 460,722 760,642 C1040,567 1240,702 1500,622"
            strokeWidth="1"
            strokeDasharray="4 8"
          />
        </g>

        {/* Center-left vertical-stepped halftone ribbon */}
        <path
          d="M210,260 C340,220 420,340 390,480 C360,620 220,660 140,560 C70,470 90,300 210,260 Z"
          fill="url(#halftone-fine)"
        />
        <path
          d="M-40,470 C90,420 230,490 250,640 C270,790 140,920 -40,920 Z"
          fill="url(#halftone-medium)"
        />

        {/* Center & Center-right geometric & organic halftone shapes */}
        <path
          d="M980,290 C1120,250 1260,340 1290,490 C1320,640 1180,740 1030,680 C900,625 860,325 980,290 Z"
          fill="url(#halftone-medium)"
        />
        <circle cx="880" cy="170" r="135" fill="url(#halftone-soft)" />
        <path
          d="M540,70 C650,30 780,85 810,190 C840,295 730,360 610,330 C490,300 440,105 540,70 Z"
          fill="url(#halftone-fine)"
        />
        <circle cx="720" cy="460" r="150" fill="url(#halftone-soft)" />
        <circle cx="720" cy="460" r="115" fill="none" stroke={lineTone} strokeWidth="1.2" strokeDasharray="5 7" opacity={isDark ? "0.14" : "0.24"} />

        {/* Bottom-right & bottom-center sweeping halftone waves */}
        <path
          d="M1140,540 C1280,490 1440,560 1490,710 L1490,940 L980,940 C1020,760 1020,580 1140,540 Z"
          fill="url(#halftone-bold)"
        />
        <path
          d="M420,670 C590,600 780,660 860,810 C900,885 870,940 820,960 L340,960 C310,830 310,715 420,670 Z"
          fill="url(#halftone-fine)"
        />
        <circle cx="320" cy="790" r="145" fill="url(#halftone-soft)" />
        <circle cx="1180" cy="790" r="160" fill="none" stroke={lineTone} strokeWidth="1.2" strokeDasharray="8 6" opacity={isDark ? "0.14" : "0.22"} />

        {/* Subtle scattered crisp halftone & sparkle star accents */}
        <circle cx="480" cy="480" r="95" fill="url(#halftone-medium)" />
        <circle cx="1360" cy="480" r="110" fill="url(#halftone-soft)" />

        {/* 4-Point Sparkle Motifs */}
        <g fill={lineTone} opacity={isDark ? "0.22" : "0.35"}>
          <path d="M510 150 L513 159 L522 162 L513 165 L510 174 L507 165 L498 162 L507 159 Z" />
          <path d="M930 250 L934 261 L945 265 L934 269 L930 280 L926 269 L915 265 L926 261 Z" />
          <path d="M590 735 L593 744 L602 747 L593 750 L590 759 L587 750 L578 747 L587 744 Z" />
          <path d="M845 695 L848 703 L856 706 L848 709 L845 717 L842 709 L834 706 L842 703 Z" />
        </g>
      </svg>
    </div>
  );
}
