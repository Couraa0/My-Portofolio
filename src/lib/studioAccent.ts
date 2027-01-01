import { useCallback, useEffect, useState } from "react";

export type StudioAccent = "sky" | "coral" | "lime";

export const STUDIO_ACCENT_KEY = "rakha_studio_accent_v2";
export const STUDIO_ACCENT_EVENT = "studioAccentChange";
export const STUDIO_ACCENT_TRANSITION_EVENT = "studioAccentTransition";

export interface StudioAccentTransitionDetail {
  accent: StudioAccent;
  x: number;
  y: number;
}

export const STUDIO_ACCENTS: {
  id: StudioAccent;
  label: string;
  swatch: string;
  ringColor: string;
}[] = [
  { id: "sky", label: "Ocean Blue", swatch: "#0ea5e9", ringColor: "rgba(14, 165, 233, 0.35)" },
  { id: "coral", label: "Sunset Coral", swatch: "#ff5724", ringColor: "rgba(255, 87, 36, 0.35)" },
  { id: "lime", label: "Volt Lime", swatch: "#84cc16", ringColor: "rgba(132, 204, 22, 0.38)" },
];

export function readStoredStudioAccent(): StudioAccent {
  if (typeof window === "undefined") return "sky";
  try {
    const saved = localStorage.getItem(STUDIO_ACCENT_KEY);
    if (saved === "sky" || saved === "coral" || saved === "lime") return saved;
  } catch {
    // ignore storage errors
  }
  return "sky";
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
      if (detail === "sky" || detail === "coral" || detail === "lime") {
        setAccentState(detail);
      }
    };
    const onStorage = (e: StorageEvent) => {
      if (
        e.key === STUDIO_ACCENT_KEY &&
        (e.newValue === "sky" || e.newValue === "coral" || e.newValue === "lime")
      ) {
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

  const setAccent = useCallback(
    (next: StudioAccent, origin?: { x: number; y: number }) => {
      const prev = readStoredStudioAccent();
      setAccentState(next);
      applyStudioAccentToDom(next);
      try {
        localStorage.setItem(STUDIO_ACCENT_KEY, next);
      } catch {
        // ignore storage errors
      }
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent<StudioAccent>(STUDIO_ACCENT_EVENT, { detail: next }));
        if (next !== prev) {
          window.dispatchEvent(
            new CustomEvent<StudioAccentTransitionDetail>(STUDIO_ACCENT_TRANSITION_EVENT, {
              detail: {
                accent: next,
                x: origin?.x ?? window.innerWidth / 2,
                y: origin?.y ?? window.innerHeight * 0.14,
              },
            })
          );
        }
      }
    },
    []
  );

  return { accent, setAccent };
}
