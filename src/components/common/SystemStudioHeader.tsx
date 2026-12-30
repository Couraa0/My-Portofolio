import React from "react";
import { StudioColorToggle } from "@/components/common/StudioColorToggle";

interface SystemStudioHeaderProps {
  statusLabel: string;
  statusTone?: "accent" | "warning" | "danger";
  brandHref?: string;
  rightSlot?: React.ReactNode;
}

/**
 * Floating Executive Studio Capsule Header for standalone system pages
 * (404, 500, Offline, and Maintenance).
 * Intentionally uses zero <img> tags so offline pages render 100% network-free.
 */
export const SystemStudioHeader: React.FC<SystemStudioHeaderProps> = ({
  statusLabel,
  statusTone = "accent",
  brandHref,
  rightSlot,
}) => {
  const dotClass =
    statusTone === "danger"
      ? "bg-rose-500"
      : statusTone === "warning"
        ? "bg-amber-500"
        : "bg-[var(--p-accent)]";

  const brandContent = (
    <span className="inline-flex items-center gap-2 pl-0.5 select-none">
      <span
        aria-hidden="true"
        className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center font-heading font-extrabold text-xs sm:text-sm shadow-xs shrink-0"
        style={{
          background: "var(--p-accent-gradient)",
          color: "var(--p-accent-on)",
        }}
      >
        R
        <span
          className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-card ${dotClass}`}
        />
      </span>
      <span className="flex flex-col text-left leading-none">
        <span className="font-heading text-[15px] sm:text-[16px] font-extrabold tracking-tight text-foreground">
          Rakha<span style={{ color: "var(--p-accent)" }}>.</span>
        </span>
        <span className="hidden min-[380px]:inline-block text-[9.5px] font-semibold text-muted-foreground mt-0.5">
          Portfolio Studio
        </span>
      </span>
    </span>
  );

  return (
    <header className="fixed top-0 left-0 right-0 z-30 px-3.5 sm:px-6 pt-2.5 sm:pt-3.5 pointer-events-none">
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-2 studio-floating-pill h-[50px] sm:h-12 px-2.5 sm:px-3.5 pointer-events-auto">
        {brandHref ? (
          <a
            href={brandHref}
            className="inline-flex items-center hover:opacity-90 transition-opacity"
          >
            {brandContent}
          </a>
        ) : (
          <div className="inline-flex items-center">{brandContent}</div>
        )}

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10.5px] font-bold bg-secondary border border-border text-muted-foreground">
            <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
            <span>{statusLabel}</span>
          </span>

          {rightSlot}

          <StudioColorToggle size="sm" />
        </div>
      </div>
    </header>
  );
};

export default SystemStudioHeader;
