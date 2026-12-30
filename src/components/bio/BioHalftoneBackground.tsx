interface BioHalftoneBackgroundProps {
  isDark: boolean;
}

export function BioHalftoneBackground({ isDark }: BioHalftoneBackgroundProps) {
  const dotColor = isDark ? "rgba(255,255,255,0.06)" : "rgba(24,24,27,0.065)";
  const ringColor = isDark ? "rgba(255,255,255,0.05)" : "rgba(24,24,27,0.05)";

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
      aria-hidden="true"
    >
      {/* Subtle Studio Ambient Accent Wash */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 12% 14%, var(--p-accent-tint) 0%, transparent 42%), radial-gradient(circle at 88% 82%, var(--p-accent-tint) 0%, transparent 46%)",
        }}
      />

      {/* Fine Architectural Studio Dot Grid */}
      <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern
            id="studio-bio-dots"
            width="28"
            height="28"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="14" cy="14" r="1.15" fill={dotColor} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#studio-bio-dots)" />
        <g stroke={ringColor} fill="none">
          <circle cx="8%" cy="12%" r="160" strokeWidth="1" strokeDasharray="6 6" />
          <circle cx="8%" cy="12%" r="230" strokeWidth="1" />
          <circle cx="92%" cy="86%" r="180" strokeWidth="1" strokeDasharray="6 6" />
          <circle cx="92%" cy="86%" r="260" strokeWidth="1" />
        </g>
      </svg>
    </div>
  );
}
