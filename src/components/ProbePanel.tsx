"use client";

import { motion } from "framer-motion";
import { CheckCircle2, HelpCircle, XCircle } from "lucide-react";
import { MathText } from "./MathExpression";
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
    <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4">
      <div className="mb-3 flex items-center justify-between border-b border-[var(--border-hairline)] pb-2.5">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-[var(--accent-primary)]" />
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Diagnostic Micro-Probes
          </h2>
        </div>
        <span className="font-mono text-xs text-[var(--text-muted)]">
          {probesAsked} / {maxProbes} probes
        </span>
      </div>

      {activeProbe ? (
        <motion.div
          key={activeProbe.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--status-suspected-text)]">
              Probing Node: {activeNodeTitle}
            </span>
          </div>

          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-sm font-medium text-[var(--text-primary)]">
            <MathText text={activeProbe.question} />
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            {activeProbe.options.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => onSubmitAnswer(option)}
                className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-3 py-2 text-left font-mono text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft)]"
              >
                <MathText text={option} />
              </button>
            ))}
          </div>
        </motion.div>
      ) : (
        <p className="text-xs text-[var(--text-muted)]">
          {probeHistory.length === 0
            ? "Submit a step-by-step solution above or select a demo preset to begin prerequisite probing."
            : "Micro-probe sequence complete."}
        </p>
      )}

      {probeHistory.length > 0 ? (
        <div className="mt-4 space-y-1.5 border-t border-[var(--border-hairline)] pt-3">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            Traversal Log
          </p>
          {probeHistory.map((entry) => (
            <div
              key={`${entry.probeId}-${entry.timestamp}`}
              className="flex items-center justify-between gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs"
            >
              <span className="truncate text-[var(--text-muted)]">
                {entry.prompt}
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 font-mono">
                <span className="text-[var(--text-primary)]">
                  {entry.studentAnswer}
                </span>
                {entry.isCorrect ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-mastered-text)]" />
                ) : (
                  <XCircle className="h-3.5 w-3.5 text-[var(--status-gap-text)]" />
                )}
              </span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
