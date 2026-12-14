"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { MotionConfig } from "framer-motion";

export type GapMapTheme = "obsidian" | "archival";

interface ThemeContextValue {
  theme: GapMapTheme;
  setTheme: (next: GapMapTheme) => void;
  toggleTheme: () => void;
}

const STORAGE_KEY = "gapmap:theme";

const ThemeContext = createContext<ThemeContextValue>({
  theme: "obsidian",
  setTheme: () => undefined,
  toggleTheme: () => undefined,
});

function readStoredTheme(): GapMapTheme {
  if (typeof window === "undefined") return "obsidian";
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw === "archival" || raw === "obsidian" ? raw : "obsidian";
  } catch {
    return "obsidian";
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<GapMapTheme>("obsidian");

  useEffect(() => {
    const initial = readStoredTheme();
    document.documentElement.setAttribute("data-theme", initial);
    const frame = window.requestAnimationFrame(() => {
      setThemeState(initial);
    });

    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        const next =
          event.newValue === "archival" || event.newValue === "obsidian"
            ? event.newValue
            : "obsidian";
        document.documentElement.setAttribute("data-theme", next);
        setThemeState(next);
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const setTheme = useCallback((next: GapMapTheme) => {
    setThemeState(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage may be restricted in private browsing.
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "obsidian" ? "archival" : "obsidian");
  }, [theme, setTheme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
