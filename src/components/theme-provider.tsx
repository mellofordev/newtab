import { useEffect } from "react"

type Theme = "dark" | "light" | "system"

// Function to get system theme
const getSystemTheme = (): "dark" | "light" => {
  if (typeof window === "undefined") return "light"
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light"
}

// Function to apply theme to DOM
const applyTheme = (themeToApply: Theme) => {
  if (typeof document === "undefined") return
  
  const root = document.documentElement
  const actualTheme = themeToApply === "system" ? getSystemTheme() : themeToApply
  
  if (actualTheme === "dark") {
    root.classList.add("dark")
  } else {
    root.classList.remove("dark")
  }
}

// Get current theme from localStorage or default to system
const getCurrentTheme = (): Theme => {
  if (typeof window === "undefined") return "system"
  const storedTheme = localStorage.getItem("theme") as Theme | null
  return storedTheme || "system"
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Apply theme on mount
    const currentTheme = getCurrentTheme()
    applyTheme(currentTheme)

    // Listen for system theme changes
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)")
    const handleChange = () => {
      // Only apply if theme is set to system
      const activeTheme = getCurrentTheme()
      if (activeTheme === "system") {
        applyTheme("system")
      }
    }

    // Modern browsers
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", handleChange)
    } else {
      // Fallback for older browsers
      mediaQuery.addListener(handleChange)
    }

    return () => {
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener("change", handleChange)
      } else {
        mediaQuery.removeListener(handleChange)
      }
    }
  }, [])

  return <>{children}</>
}

