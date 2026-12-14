"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isObsidian = theme === "obsidian";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={
        isObsidian
          ? "Switch to Archival Paper light theme"
          : "Switch to Obsidian Studio dark theme"
      }
      className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-elevated)]"
    >
      {isObsidian ? (
        <>
          <Sun className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
          <span className="hidden sm:inline">Archival</span>
        </>
      ) : (
        <>
          <Moon className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
          <span className="hidden sm:inline">Obsidian</span>
        </>
      )}
    </button>
  );
}
