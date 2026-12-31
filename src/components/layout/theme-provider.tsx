import { createContext, useContext, useEffect } from "react";

type Theme = "light";

type ThemeProviderProps = {
  children: React.ReactNode;
  defaultTheme?: string;
  storageKey?: string;
};

type ThemeProviderState = {
  theme: Theme;
  setTheme: (theme: string) => void;
};

const initialState: ThemeProviderState = {
  theme: "light",
  setTheme: () => null,
};

const ThemeProviderContext = createContext<ThemeProviderState>(initialState);

/**
 * Light-only Studio ThemeProvider — permanently enforces clean Light Mode
 * across the entire Web Portfolio and Bio Hub, clearing any legacy dark class.
 */
export function ThemeProvider({
  children,
  storageKey = "vite-ui-theme",
  ...props
}: ThemeProviderProps) {
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("dark");
    root.classList.add("light");
    try {
      localStorage.setItem(storageKey, "light");
    } catch {
      // ignore storage errors
    }
  }, [storageKey]);

  const value: ThemeProviderState = {
    theme: "light",
    setTheme: () => {
      const root = window.document.documentElement;
      root.classList.remove("dark");
      root.classList.add("light");
    },
  };

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  );
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext);

  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }

  return context;
};
