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
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-900">
          Diagnostic Micro-Probes
        </h2>
        <span className="text-xs text-slate-500">
          {probesAsked} / {maxProbes} probes
        </span>
      </div>
      {activeProbe ? (
        <div className="space-y-2">
          <p className="text-xs font-medium text-slate-600">
            Testing: {activeNodeTitle}
          </p>
          <p className="text-sm text-slate-900">{activeProbe.prompt}</p>
          <button
            type="button"
            onClick={() => onSubmitAnswer("")}
            className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white"
          >
            Submit Probe
          </button>
        </div>
      ) : (
        <p className="text-xs text-slate-500">
          No active probe. History entries: {probeHistory.length}.
        </p>
      )}
    </div>
  );
}
