import { Check } from "lucide-react";
import { STUDIO_ACCENTS, useStudioAccent } from "@/lib/studioAccent";

interface StudioColorToggleProps {
  size?: "sm" | "md";
  className?: string;
}

/**
 * Ergonomic, high-visibility 3-Color Studio Accent Switcher replacing the Dark Mode toggle
 * across Web Portfolio Navbar, Mobile Topbar/Drawer, and Bio Hub.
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
      aria-label="Pilih warna tema"
      className={`inline-flex items-center rounded-full bg-secondary border border-border shadow-2xs shrink-0 ${
        isSm ? "h-9 px-1.5 gap-1" : "h-9 px-1.5 gap-1.5"
      } ${className}`}
    >
      {STUDIO_ACCENTS.map((item) => {
        const active = accent === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => setAccent(item.id)}
            title={`Warna Tema: ${item.label}`}
            aria-label={`Warna ${item.label}`}
            aria-pressed={active}
            className={`relative rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer shrink-0 ${
              isSm ? "w-6 h-6" : "w-[26px] h-[26px]"
            } ${
              active
                ? "scale-105 ring-2 ring-[#18181b] ring-offset-2 ring-offset-card shadow-xs"
                : "opacity-80 hover:opacity-100 hover:scale-105"
            }`}
            style={{ backgroundColor: item.swatch }}
          >
            {active && (
              <Check
                size={12}
                strokeWidth={3.2}
                className="text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)]"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

export default StudioColorToggle;
