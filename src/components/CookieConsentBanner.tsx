"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";

const CONSENT_KEY = "gapmap:consent";

export function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        const stored = window.localStorage.getItem(CONSENT_KEY);
        if (!stored) {
          setVisible(true);
        }
      } catch {
        setVisible(false);
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const handleChoice = (choice: "all" | "essential") => {
    try {
      window.localStorage.setItem(CONSENT_KEY, choice);
    } catch {
      // Ignore storage errors.
    }
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible ? (
        <motion.aside
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.98 }}
          transition={{ type: "spring", stiffness: 320, damping: 28 }}
          aria-label="Local storage and privacy preferences"
          className="fixed bottom-4 right-4 z-40 w-[calc(100%-2rem)] max-w-sm rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 shadow-2xl"
        >
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)]">
              <ShieldCheck className="h-4 w-4 text-[var(--accent-primary)]" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xs font-semibold tracking-tight text-[var(--text-primary)]">
                Local Storage &amp; Session Preferences
              </h2>
              <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                Gap Map stores your mastery progress, theme preference, and
                diagnostic history locally in your browser so no account is
                required.
              </p>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleChoice("all")}
                  className="rounded-md bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-secondary)]"
                >
                  Accept All
                </button>
                <button
                  type="button"
                  onClick={() => handleChoice("essential")}
                  className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
                >
                  Essential Only
                </button>
              </div>
            </div>
          </div>
        </motion.aside>
      ) : null}
    </AnimatePresence>
  );
}
