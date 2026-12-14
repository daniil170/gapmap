"use client";

import Link from "next/link";
import { ArrowUpRight, RotateCcw } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { ThemeToggle } from "./ThemeToggle";
import { triggerIntroReplay } from "./IntroOverlay";

interface SiteHeaderProps {
  compact?: boolean;
}

export function SiteHeader({ compact = false }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[var(--text-primary)] transition-opacity hover:opacity-85"
          >
            <BrandLogo size={28} />
            <span className="text-sm font-semibold tracking-tight">
              Gap Map
            </span>
          </Link>

          {!compact ? (
            <nav
              aria-label="Primary navigation"
              className="hidden items-center gap-5 text-xs font-medium text-[var(--text-muted)] md:flex"
            >
              <a
                href="#how-it-works"
                className="transition-colors hover:text-[var(--text-primary)]"
              >
                How It Works
              </a>
              <a
                href="#who-its-for"
                className="transition-colors hover:text-[var(--text-primary)]"
              >
                Who It&apos;s For
              </a>
              <a
                href="#architecture"
                className="transition-colors hover:text-[var(--text-primary)]"
              >
                Architecture
              </a>
              <Link
                href="/app?mode=check"
                className="transition-colors hover:text-[var(--text-primary)]"
              >
                Knowledge Check
              </Link>
            </nav>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={triggerIntroReplay}
            title="Replay Intro Animation"
            className="hidden items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] sm:inline-flex"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Intro</span>
          </button>

          <ThemeToggle />

          <Link
            href="/app"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-secondary)]"
          >
            <span>Open Workspace</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </header>
  );
}
