"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import { BrandLogo } from "./BrandLogo";

const INTRO_SESSION_KEY = "gapmap:intro_seen";

export function triggerIntroReplay() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("gapmap:replay-intro"));
  }
}

export function IntroOverlay() {
  const [visible, setVisible] = useState(false);

  const dismiss = useCallback(() => {
    setVisible(false);
    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    } catch {
      // Ignore storage errors.
    }
  }, []);

  useEffect(() => {
    let timerId: number | undefined;

    const frame = window.requestAnimationFrame(() => {
      try {
        const seen = window.sessionStorage.getItem(INTRO_SESSION_KEY);
        if (!seen) {
          setVisible(true);
          timerId = window.setTimeout(() => {
            dismiss();
          }, 2300);
        }
      } catch {
        // Skip intro if sessionStorage is unavailable.
      }
    });

    const handleReplay = () => {
      setVisible(true);
      if (timerId) window.clearTimeout(timerId);
      timerId = window.setTimeout(() => {
        dismiss();
      }, 2300);
    };

    window.addEventListener("gapmap:replay-intro", handleReplay);
    return () => {
      window.cancelAnimationFrame(frame);
      if (timerId) window.clearTimeout(timerId);
      window.removeEventListener("gapmap:replay-intro", handleReplay);
    };
  }, [dismiss]);

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          key="gapmap-intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: "easeOut" } }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--bg-canvas)] px-6"
          role="dialog"
          aria-label="Gap Map introduction sequence"
        >
          <div className="flex flex-col items-center text-center">
            <BrandLogo size={84} animated />
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.85, ease: "easeOut" }}
              className="mt-5 space-y-1.5"
            >
              <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-[var(--accent-primary)]">
                Root-Cause Diagnostics
              </p>
              <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
                Gap Map
              </h1>
            </motion.div>
          </div>

          <button
            type="button"
            onClick={dismiss}
            className="mt-10 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1.5 font-mono text-xs text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            Skip Intro
          </button>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
