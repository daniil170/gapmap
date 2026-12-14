"use client";

import { Maximize2, Minimize2, Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";

interface FocusModeToggleProps {
  focusMode: boolean;
  onToggleFocusMode: () => void;
}

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function FocusModeToggle({
  focusMode,
  onToggleFocusMode,
}: FocusModeToggleProps) {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const interval = window.setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [running]);

  return (
    <div className="flex items-center gap-2">
      {focusMode ? (
        <div className="flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1.5">
          <span className="font-mono text-xs font-semibold text-[var(--accent-primary)]">
            {formatDuration(seconds)}
          </span>
          <button
            type="button"
            onClick={() => setRunning((prev) => !prev)}
            aria-label={running ? "Pause focus timer" : "Start focus timer"}
            className="rounded p-0.5 text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
          >
            {running ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setSeconds(0);
            }}
            aria-label="Reset focus timer"
            className="rounded p-0.5 text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => {
          const next = !focusMode;
          setRunning(next);
          onToggleFocusMode();
        }}
        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
          focusMode
            ? "border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]"
            : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
        }`}
      >
        {focusMode ? (
          <>
            <Minimize2 className="h-3.5 w-3.5" />
            <span>Exit Focus</span>
          </>
        ) : (
          <>
            <Maximize2 className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            <span>Focus Mode</span>
          </>
        )}
      </button>
    </div>
  );
}
