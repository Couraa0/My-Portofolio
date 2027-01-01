import { Droplets, Flame, Leaf, type LucideIcon } from "lucide-react";
import {
  STUDIO_ACCENTS,
  useStudioAccent,
  type StudioAccent,
} from "@/lib/studioAccent";

interface StudioColorToggleProps {
  size?: "sm" | "md";
  className?: string;
}

const ACCENT_ICON_META: Record<
  StudioAccent,
  {
    Icon: LucideIcon;
    activeGradient: string;
    activeText: string;
    activeShadow: string;
    hoverColorClass: string;
  }
> = {
  sky: {
    Icon: Droplets,
    activeGradient: "linear-gradient(135deg, #38bdf8 0%, #0ea5e9 52%, #0284c7 100%)",
    activeText: "#ffffff",
    activeShadow: "0 4px 12px -2px rgba(14, 165, 233, 0.48)",
    hoverColorClass: "hover:text-sky-600",
  },
  coral: {
    Icon: Flame,
    activeGradient: "linear-gradient(135deg, #ff7448 0%, #ff5724 52%, #e84312 100%)",
    activeText: "#ffffff",
    activeShadow: "0 4px 12px -2px rgba(255, 87, 36, 0.45)",
    hoverColorClass: "hover:text-orange-600",
  },
  lime: {
    Icon: Leaf,
    activeGradient: "linear-gradient(135deg, #bef264 0%, #84cc16 55%, #65a30d 100%)",
    activeText: "#141a05",
    activeShadow: "0 4px 12px -2px rgba(132, 204, 22, 0.48)",
    hoverColorClass: "hover:text-lime-700",
  },
};

/**
 * Finexy-style Segmented Icon Theme Switcher — replaces plain color dots with
 * expressive elemental icons (Droplets = Ocean Blue, Flame = Sunset Coral, Leaf = Volt Lime).
 */
export function StudioColorToggle({
  size = "md",
  className = "",
}: StudioColorToggleProps) {
  const { accent, setAccent } = useStudioAccent();
  const isSm = size === "sm";

  return (
    <div
      role="group"
      aria-label="Pilih tema warna"
      className={`inline-flex items-center rounded-full bg-secondary border border-border p-[3px] shadow-2xs shrink-0 ${
        isSm ? "h-9 gap-0.5" : "h-9 gap-1"
      } ${className}`}
    >
      {STUDIO_ACCENTS.map((item) => {
        const active = accent === item.id;
        const meta = ACCENT_ICON_META[item.id];
        const Icon = meta.Icon;

        return (
          <button
            key={item.id}
            type="button"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setAccent(item.id, {
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2,
              });
            }}
            title={`Tema: ${item.label}`}
            aria-label={`Tema ${item.label}`}
            aria-pressed={active}
            className={`relative rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer shrink-0 ${
              isSm ? "w-[28px] h-[28px]" : "w-[30px] h-[28px]"
            } ${
              active
                ? "scale-105"
                : `text-muted-foreground hover:bg-card/85 ${meta.hoverColorClass}`
            }`}
            style={
              active
                ? {
                    background: meta.activeGradient,
                    color: meta.activeText,
                    boxShadow: meta.activeShadow,
                  }
                : undefined
            }
          >
            <Icon
              size={isSm ? 14 : 14.5}
              strokeWidth={active ? 2.4 : 2}
              className="transition-transform duration-200"
            />
          </button>
        );
      })}
    </div>
  );
}

export default StudioColorToggle;
