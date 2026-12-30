import { useCallback, useEffect, useState } from "react";

export type StudioAccent = "coral" | "lime" | "sky";

export const STUDIO_ACCENT_KEY = "admin_accent_theme";
export const STUDIO_ACCENT_EVENT = "studioAccentChange";

export const STUDIO_ACCENTS: {
  id: StudioAccent;
  label: string;
  swatch: string;
}[] = [
  { id: "coral", label: "Finexy Coral", swatch: "#ff5724" },
  { id: "lime", label: "Monetra Lime", swatch: "#84cc16" },
  { id: "sky", label: "Coura Sky", swatch: "#0ea5e9" },
];

export function readStoredStudioAccent(): StudioAccent {
  if (typeof window === "undefined") return "coral";
  try {
    const saved = localStorage.getItem(STUDIO_ACCENT_KEY);
    if (saved === "coral" || saved === "lime" || saved === "sky") return saved;
  } catch {
    // ignore storage errors
  }
  return "coral";
}

export function applyStudioAccentToDom(accent: StudioAccent) {
  if (typeof document === "undefined") return;
  document.documentElement.setAttribute("data-studio-accent", accent);
  document.documentElement.setAttribute("data-admin-accent", accent);
}

export function useStudioAccent() {
  const [accent, setAccentState] = useState<StudioAccent>(() => readStoredStudioAccent());

  useEffect(() => {
    applyStudioAccentToDom(accent);
  }, [accent]);

  useEffect(() => {
    const onAccentEvent = (e: Event) => {
      const detail = (e as CustomEvent<StudioAccent>).detail;
      if (detail === "coral" || detail === "lime" || detail === "sky") {
        setAccentState(detail);
      }
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === STUDIO_ACCENT_KEY && (e.newValue === "coral" || e.newValue === "lime" || e.newValue === "sky")) {
        setAccentState(e.newValue);
        applyStudioAccentToDom(e.newValue);
      }
    };
    window.addEventListener(STUDIO_ACCENT_EVENT, onAccentEvent);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(STUDIO_ACCENT_EVENT, onAccentEvent);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const setAccent = useCallback((next: StudioAccent) => {
    setAccentState(next);
    applyStudioAccentToDom(next);
    try {
      localStorage.setItem(STUDIO_ACCENT_KEY, next);
    } catch {
      // ignore storage errors
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent<StudioAccent>(STUDIO_ACCENT_EVENT, { detail: next }));
    }
  }, []);

  return { accent, setAccent };
}
