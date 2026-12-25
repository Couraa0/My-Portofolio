import { motion } from "framer-motion";
import type { ReactNode } from "react";
import AnimatedSection from "./AnimatedSection";

interface SectionHeaderProps {
  icon: ReactNode;
  title: ReactNode;
  subtitle?: string;
  mascotSrc?: string;
  mascotAlt?: string;
  accentGradient?: string;
  className?: string;
  showDivider?: boolean;
  rightSlot?: ReactNode;
}

export default function SectionHeader({
  icon,
  title,
  subtitle,
  mascotSrc,
  mascotAlt = "Coura mascot",
  accentGradient = "from-sky-500 to-blue-600",
  className = "mb-10 sm:mb-12",
  showDivider = true,
  rightSlot,
}: SectionHeaderProps) {
  return (
    <AnimatedSection>
      <div
        className={`relative text-left ${
          showDivider ? "pb-5 sm:pb-6 border-b border-border/60" : ""
        } ${className}`}
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 sm:gap-4 min-w-0">
            {/* Sleek gradient icon badge */}
            <span
              className={`inline-flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br ${accentGradient} text-white shrink-0 shadow-[0_10px_24px_-8px_rgba(14,165,233,0.5)]`}
            >
              {icon}
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-3 flex-wrap">
                <h2 className="font-heading text-2xl sm:text-3xl md:text-4xl font-extrabold text-foreground tracking-tight leading-tight m-0">
                  {title}
                </h2>
              </div>

              {subtitle && (
                <p className="text-muted-foreground text-xs sm:text-sm mt-1.5 max-w-2xl leading-relaxed m-0">
                  {subtitle}
                </p>
              )}

              {/* Subtle modern accent bar */}
              <div className="mt-3 flex items-center gap-1.5" aria-hidden="true">
                <span className={`h-1 w-10 rounded-full bg-gradient-to-r ${accentGradient}`} />
                <span className="h-1 w-2.5 rounded-full bg-sky-400/50" />
                <span className="h-1 w-1 rounded-full bg-sky-400/35" />
              </div>
            </div>
          </div>

          {rightSlot ? (
            <div className="shrink-0 hidden sm:flex items-center">{rightSlot}</div>
          ) : mascotSrc ? (
            <motion.img
              src={mascotSrc}
              alt={mascotAlt}
              className="w-16 sm:w-[76px] h-auto drop-shadow-md select-none hidden md:block pointer-events-none shrink-0"
              loading="lazy"
              animate={{ y: [0, -5, 0], rotate: [0, -3, 0] }}
              transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
              draggable={false}
            />
          ) : null}
        </div>
      </div>
    </AnimatedSection>
  );
}
