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
  className = "mb-4 sm:mb-6",
  showDivider = false,
  rightSlot,
}: SectionHeaderProps) {
  return (
    <AnimatedSection>
      <div
        className={`relative text-left ${
          showDivider ? "pb-3.5 sm:pb-5 border-b border-border" : ""
        } ${className}`}
      >
        <div className="flex items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-start gap-2.5 sm:gap-3 min-w-0">
            {/* Proportional Executive Studio Squircle Icon */}
            <div className="relative inline-flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-[11px] sm:rounded-[14px] bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)] shrink-0 shadow-xs mt-0.5 [&_svg]:w-[15px] [&_svg]:h-[15px] sm:[&_svg]:w-[18px] sm:[&_svg]:h-[18px]">
              {icon}
              <span
                className="absolute -top-0.5 -right-0.5 w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full ring-2 ring-background"
                style={{ backgroundColor: "var(--p-accent)" }}
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="font-heading text-[1.12rem] sm:text-2xl lg:text-[26px] font-extrabold text-foreground tracking-[-0.025em] leading-tight m-0">
                {title}
              </h2>

              {subtitle && (
                <p className="text-muted-foreground text-[11.5px] sm:text-[13px] mt-0.5 sm:mt-1 max-w-2xl leading-relaxed line-clamp-2 sm:line-clamp-none m-0">
                  {subtitle}
                </p>
              )}

              <div className="mt-1.5 sm:mt-2.5 flex items-center gap-1 sm:gap-1.5" aria-hidden="true">
                <span
                  className="h-[3px] sm:h-1 w-6 sm:w-7 rounded-full"
                  style={{ background: "var(--p-accent-gradient)" }}
                />
                <span className="h-[3px] sm:h-1 w-1.5 sm:w-2 rounded-full bg-[var(--p-obsidian)] opacity-75" />
              </div>
            </div>
          </div>

          {rightSlot ? (
            <div className="shrink-0 hidden sm:flex items-center">{rightSlot}</div>
          ) : mascotSrc ? (
            <motion.img
              src={mascotSrc}
              alt={mascotAlt}
              className="w-11 sm:w-[52px] h-auto drop-shadow-2xs select-none hidden md:block pointer-events-none shrink-0"
              loading="lazy"
              animate={{ y: [0, -4, 0], rotate: [0, -2, 0] }}
              transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
              draggable={false}
            />
          ) : null}
        </div>
      </div>
    </AnimatedSection>
  );
}
