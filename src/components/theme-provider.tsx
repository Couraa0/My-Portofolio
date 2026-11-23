import { createContext, useContext, useEffect, useState, useCallback } from "react"

export type Theme = "dark" | "light" | "system"

export type ThemeProviderState = {
  theme: Theme
  resolvedTheme: "dark" | "light"
  isDark: boolean
  themeLabel: "DAYLIGHT STUDIO" | "MIDNIGHT SYSTEM"
  setTheme: (theme: Theme) => void
  toggleTheme: (event?: React.MouseEvent | MouseEvent) => void
}

const initialState: ThemeProviderState = {
  theme: "light",
  resolvedTheme: "light",
  isDark: false,
  themeLabel: "DAYLIGHT STUDIO",
  setTheme: () => null,
  toggleTheme: () => null,
}

const ThemeProviderContext = createContext<ThemeProviderState>(initialState)

export function ThemeProvider({
  children,
  defaultTheme = "light",
  storageKey = "vite-ui-theme",
  ...props
}: {
  children: React.ReactNode
  defaultTheme?: Theme
  storageKey?: string
}) {
  const [theme, setThemeState] = useState<Theme>(
    () => (localStorage.getItem(storageKey) as Theme) || defaultTheme
  )

  const [resolvedTheme, setResolvedTheme] = useState<"dark" | "light">("light")

  useEffect(() => {
    const root = window.document.documentElement
    root.classList.remove("light", "dark")

    let activeTheme: "dark" | "light" = "light"
    if (theme === "system") {
      activeTheme = window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
    } else {
      activeTheme = theme
    }

    setResolvedTheme(activeTheme)
    root.classList.add(activeTheme)
  }, [theme])

  const setTheme = useCallback(
    (newTheme: Theme) => {
      localStorage.setItem(storageKey, newTheme)
      setThemeState(newTheme)
    },
    [storageKey]
  )

  const toggleTheme = useCallback(
    (event?: React.MouseEvent | MouseEvent) => {
      const nextTheme: Theme = resolvedTheme === "dark" ? "light" : "dark"

      // Check if browser supports View Transitions API
      const doc = document as any
      if (
        !doc.startViewTransition ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        setTheme(nextTheme)
        return
      }

      // If click event provided, calculate coordinate-based circular wipe
      let x = window.innerWidth / 2
      let y = 0
      if (event && "clientX" in event) {
        x = event.clientX
        y = event.clientY
      }

      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      )

      const transition = doc.startViewTransition(() => {
        setTheme(nextTheme)
      })

      transition.ready.then(() => {
        const clipPath = [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${endRadius}px at ${x}px ${y}px)`,
        ]
        document.documentElement.animate(
          {
            clipPath: clipPath,
          },
          {
            duration: 700,
            easing: "cubic-bezier(0.16, 1, 0.3, 1)",
            pseudoElement: "::view-transition-new(root)",
          }
        )
      })
    },
    [resolvedTheme, setTheme]
  )

  const isDark = resolvedTheme === "dark"
  const themeLabel: "DAYLIGHT STUDIO" | "MIDNIGHT SYSTEM" = isDark
    ? "MIDNIGHT SYSTEM"
    : "DAYLIGHT STUDIO"

  const value: ThemeProviderState = {
    theme,
    resolvedTheme,
    isDark,
    themeLabel,
    setTheme,
    toggleTheme,
  }

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  )
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext)
  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider")
  return context
}
