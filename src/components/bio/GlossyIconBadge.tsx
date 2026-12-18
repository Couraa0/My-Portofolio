import type { ReactNode } from "react";

interface GlossyIconBadgeProps {
  children: ReactNode;
  gradient?: string;
  accentHex?: string;
  size?: "sm" | "md" | "lg";
  active?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<GlossyIconBadgeProps["size"]>, string> = {
  sm: "w-9 h-9 rounded-xl",
  md: "w-11 h-11 rounded-2xl",
  lg: "w-12 h-12 sm:w-14 sm:h-14 rounded-2xl",
};

/**
 * Tactile 3D glossy badge inspired by the Bio Links Hub cards.
 * Uses explicit CSS gradients/colors to avoid Tailwind palette overrides.
 */
export function GlossyIconBadge({
  children,
  gradient = "linear-gradient(135deg, #2563eb 0%, #0ea5e9 100%)",
  accentHex = "#2563eb",
  size = "md",
  active = false,
  className = "",
}: GlossyIconBadgeProps) {
  return (
    <div
      className={`relative ${SIZE_CLASSES[size]} text-white flex items-center justify-center shrink-0 transition-all duration-300 ${
        active ? "scale-110 -rotate-3" : "group-hover:scale-110 group-hover:-rotate-3"
      } ${className}`}
      style={{
        background: gradient,
        boxShadow: `0 12px 24px -6px ${accentHex}75, inset 0 -3px 0 rgba(0,0,0,0.22), inset 0 1.5px 1px rgba(255,255,255,0.6)`,
      }}
    >
      <div
        className="pointer-events-none absolute inset-x-1 top-1 h-1/2 rounded-t-[inherit]"
        style={{
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0) 100%)",
        }}
      />
      <span className="relative z-10 drop-shadow-sm flex items-center justify-center">
        {children}
      </span>
    </div>
  );
}
