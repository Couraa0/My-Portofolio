interface BioHalftoneBackgroundProps {
  isDark: boolean;
}

export function BioHalftoneBackground({ isDark }: BioHalftoneBackgroundProps) {
  const lightDot = isDark ? "#1e4b85" : "#54cdfc";
  const deepDot = isDark ? "#0d2b52" : "#0b93d6";
  const softDot = isDark ? "#163b6b" : "#37bff9";

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
      aria-hidden="true"
    >
      <svg
        className="w-full h-full"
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
            <circle cx="5" cy="5" r="2.1" fill={lightDot} opacity="0.55" />
          </pattern>

          {/* Medium halftone dot grid */}
          <pattern
            id="halftone-medium"
            width="12"
            height="12"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-18)"
          >
            <circle cx="6" cy="6" r="3" fill={deepDot} opacity="0.38" />
          </pattern>

          {/* Bold stipple dot grid */}
          <pattern
            id="halftone-bold"
            width="14"
            height="14"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(12)"
          >
            <circle cx="7" cy="7" r="3.9" fill={lightDot} opacity="0.48" />
          </pattern>

          {/* Soft accent halftone */}
          <pattern
            id="halftone-soft"
            width="9"
            height="9"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(40)"
          >
            <circle cx="4.5" cy="4.5" r="1.8" fill={softDot} opacity="0.65" />
          </pattern>
        </defs>

        {/* Top-left organic halftone wave */}
        <path
          d="M-60,-40 C180,-20 260,120 190,260 C130,380 -20,340 -80,430 Z"
          fill="url(#halftone-bold)"
        />
        <path
          d="M140,-30 C320,10 410,140 310,270 C220,390 100,260 60,150 Z"
          fill="url(#halftone-medium)"
        />

        {/* Top-right sweeping halftone cluster */}
        <path
          d="M1040,-40 C1180,40 1290,20 1480,140 L1480,420 C1280,380 1160,260 1080,140 C1020,50 960,10 1040,-40 Z"
          fill="url(#halftone-bold)"
        />
        <circle cx="1220" cy="180" r="190" fill="url(#halftone-fine)" />

        {/* Center-left vertical-stepped halftone ribbon */}
        <path
          d="M210,260 C340,220 420,340 390,480 C360,620 220,660 140,560 C70,470 90,300 210,260 Z"
          fill="url(#halftone-fine)"
        />
        <path
          d="M-40,470 C90,420 230,490 250,640 C270,790 140,920 -40,920 Z"
          fill="url(#halftone-medium)"
        />

        {/* Center-right geometric & organic halftone shapes */}
        <path
          d="M980,290 C1120,250 1260,340 1290,490 C1320,640 1180,740 1030,680 C900,625 860,325 980,290 Z"
          fill="url(#halftone-medium)"
        />
        <circle cx="880" cy="170" r="135" fill="url(#halftone-soft)" />
        <path
          d="M540,70 C650,30 780,85 810,190 C840,295 730,360 610,330 C490,300 440,105 540,70 Z"
          fill="url(#halftone-fine)"
        />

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

        {/* Subtle scattered crisp halftone accents */}
        <circle cx="480" cy="480" r="95" fill="url(#halftone-medium)" />
        <circle cx="1360" cy="480" r="110" fill="url(#halftone-soft)" />
      </svg>
    </div>
  );
}
