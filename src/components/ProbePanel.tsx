"use client";

import { MicroProbe } from "@/types/graph";
import { ProbeAnswerRecord } from "@/types/session";

interface ProbePanelProps {
  activeNodeTitle: string | null;
  activeProbe: MicroProbe | null;
  probeHistory: ProbeAnswerRecord[];
  probesAsked: number;
  maxProbes: number;
  onSubmitAnswer: (answer: string) => void;
}

export function ProbePanel({
  activeNodeTitle,
  activeProbe,
  probeHistory,
  probesAsked,
  maxProbes,
  onSubmitAnswer,
}: ProbePanelProps) {
  return (
    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
          Diagnostic Micro-Probes
        </h2>
        <span className="font-mono text-xs text-[var(--text-muted)]">
          {probesAsked} / {maxProbes} probes
        </span>
      </div>
      {activeProbe ? (
        <div className="space-y-2">
          <p className="text-xs font-medium text-[var(--text-muted)]">
            Testing: {activeNodeTitle}
          </p>
          <p className="text-sm text-[var(--text-primary)]">
            {activeProbe.prompt}
          </p>
          <button
            type="button"
            onClick={() => onSubmitAnswer("")}
            className="rounded-md bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-foreground)]"
          >
            Submit Probe
          </button>
        </div>
      ) : (
        <p className="text-xs text-[var(--text-muted)]">
          No active probe. History entries: {probeHistory.length}.
        </p>
      )}
    </div>
  );
}
