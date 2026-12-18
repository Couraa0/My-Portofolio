import type { ReactNode } from "react";
import { getBioWhiteCardStyle, useIsDark } from "@/lib/bioSurface";

interface BioSectionFrameProps {
  id?: string;
  children: ReactNode;
  className?: string;
  topBarGradient?: string;
}

/**
 * Crisp white elevated section card over the sky-blue halftone canvas.
 * Shared across Home sections and portfolio subpages for consistent Bio styling.
 */
export function BioSectionFrame({
  id,
  children,
  className = "",
  topBarGradient = "linear-gradient(90deg, transparent, #2563eb, #0ea5e9, transparent)",
}: BioSectionFrameProps) {
  const isDark = useIsDark();

  return (
    <section id={id} className={`py-5 sm:py-7 relative z-10 text-left ${className}`}>
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
        <div
          className="relative rounded-3xl p-5 sm:p-8 md:p-10 overflow-hidden"
          style={getBioWhiteCardStyle(isDark)}
        >
          <div
            className="absolute top-0 left-10 right-10 h-[2.5px] rounded-b-full opacity-75 pointer-events-none"
            style={{ background: topBarGradient }}
          />
          {children}
        </div>
      </div>
    </section>
  );
}
