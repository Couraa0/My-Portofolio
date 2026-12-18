import { useEffect, useState, type CSSProperties } from "react";
import { useTheme } from "@/components/theme-provider";

/**
 * Resolve whether dark mode is currently active (supports "system" preference).
 */
export function useIsDark(): boolean {
  const { theme } = useTheme();
  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
      : false
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const update = () => setSystemDark(mq.matches);
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return theme === "dark" || (theme === "system" && systemDark);
}

/**
 * Solid backdrop behind the SVG halftone dot-matrix pattern.
 */
export function getBioCanvasColor(isDark: boolean): string {
  return isDark ? "#071b36" : "#17adf2";
}

/**
 * Crisp elevated white surface (deep translucent navy in dark mode) for major section containers.
 */
export function getBioWhiteCardStyle(isDark: boolean): CSSProperties {
  if (isDark) {
    return {
      background:
        "linear-gradient(145deg, rgba(12, 31, 66, 0.88) 0%, rgba(7, 20, 44, 0.84) 100%)",
      backdropFilter: "blur(24px) saturate(165%)",
      WebkitBackdropFilter: "blur(24px) saturate(165%)",
      border: "1px solid rgba(125, 211, 252, 0.22)",
      boxShadow:
        "0 22px 50px -16px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.14)",
    };
  }

  return {
    background: "rgba(255, 255, 255, 0.96)",
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    border: "1.5px solid rgba(255, 255, 255, 1)",
    boxShadow:
      "0 22px 52px -14px rgba(3, 105, 161, 0.26), 0 4px 14px -2px rgba(2, 132, 199, 0.12), inset 0 1.5px 1px rgba(255, 255, 255, 1)",
  };
}

/**
 * Frosted white liquid-glass card style for interactive Bento cards inside/over the blue canvas.
 */
export function getBioLiquidGlassStyle(isDark: boolean): CSSProperties {
  if (isDark) {
    return {
      background:
        "linear-gradient(135deg, rgba(15, 36, 74, 0.72) 0%, rgba(8, 22, 48, 0.55) 100%)",
      backdropFilter: "blur(24px) saturate(165%)",
      WebkitBackdropFilter: "blur(24px) saturate(165%)",
      border: "1px solid rgba(125, 211, 252, 0.22)",
      boxShadow:
        "0 18px 40px -14px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.14)",
    };
  }

  return {
    background:
      "linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(248, 250, 252, 0.92) 100%)",
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    border: "1.5px solid rgba(255, 255, 255, 1)",
    boxShadow:
      "0 16px 36px -14px rgba(3, 105, 161, 0.22), inset 0 1.5px 1px rgba(255, 255, 255, 1)",
  };
}

/**
 * Floating pill Navbar surface matching the Bio Links Hub aesthetic.
 */
export function getBioNavStyle(isDark: boolean, scrolled = false): CSSProperties {
  if (isDark) {
    return {
      background: scrolled ? "rgba(7, 21, 46, 0.88)" : "rgba(10, 27, 58, 0.76)",
      backdropFilter: "blur(22px) saturate(165%)",
      WebkitBackdropFilter: "blur(22px) saturate(165%)",
      border: "1px solid rgba(125, 211, 252, 0.24)",
      boxShadow: "0 14px 36px -12px rgba(0, 0, 0, 0.6)",
    };
  }

  return {
    background: scrolled ? "rgba(255, 255, 255, 0.98)" : "rgba(255, 255, 255, 0.94)",
    backdropFilter: "blur(20px) saturate(160%)",
    WebkitBackdropFilter: "blur(20px) saturate(160%)",
    border: "1.5px solid rgba(255, 255, 255, 1)",
    boxShadow: scrolled
      ? "0 16px 40px -12px rgba(3, 105, 161, 0.28), inset 0 1px 0 rgba(255, 255, 255, 1)"
      : "0 12px 30px -10px rgba(3, 105, 161, 0.22), inset 0 1px 0 rgba(255, 255, 255, 1)",
  };
}
