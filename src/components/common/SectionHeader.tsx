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
  className = "mb-8 sm:mb-10",
  showDivider = false,
  rightSlot,
}: SectionHeaderProps) {
  return (
    <AnimatedSection>
      <div
        className={`relative text-left ${
          showDivider ? "pb-5 sm:pb-6 border-b border-border" : ""
        } ${className}`}
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 sm:gap-4 min-w-0">
            {/* Executive Studio Obsidian Squircle Icon Badge */}
            <div className="relative inline-flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-[18px] bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)] shrink-0 shadow-[0_10px_22px_-8px_rgba(24,24,27,0.35)]">
              {icon}
              <span
                className="absolute -top-1 -right-1 w-3 h-3 rounded-full ring-2 ring-background"
                style={{ backgroundColor: "var(--p-accent)" }}
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-3 flex-wrap">
                <h2 className="font-heading text-2xl sm:text-3xl md:text-[34px] font-extrabold text-foreground tracking-[-0.03em] leading-tight m-0">
                  {title}
                </h2>
              </div>

              {subtitle && (
                <p className="text-muted-foreground text-xs sm:text-sm mt-1.5 max-w-2xl leading-relaxed m-0">
                  {subtitle}
                </p>
              )}

              {/* Studio Bento two-tone indicator pill */}
              <div className="mt-3 flex items-center gap-1.5" aria-hidden="true">
                <span
                  className="h-1.5 w-9 rounded-full"
                  style={{ background: "var(--p-accent-gradient)" }}
                />
                <span className="h-1.5 w-2.5 rounded-full bg-[var(--p-obsidian)] opacity-80" />
              </div>
            </div>
          </div>

          {rightSlot ? (
            <div className="shrink-0 hidden sm:flex items-center">{rightSlot}</div>
          ) : mascotSrc ? (
            <motion.img
              src={mascotSrc}
              alt={mascotAlt}
              className="w-14 sm:w-[70px] h-auto drop-shadow-sm select-none hidden md:block pointer-events-none shrink-0"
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
