"use client";

import { motion } from "framer-motion";
import { BookOpen, CheckCircle2, Lightbulb, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { MathExpression, MathText } from "./MathExpression";
import { evaluatePracticeItem } from "@/lib/remediate";
import { KnowledgeNode } from "@/types/graph";

interface RemediationCardProps {
  node: KnowledgeNode | null;
  isMastered: boolean;
  onMarkMastered: (nodeId: string) => void;
}

export function RemediationCard({
  node,
  isMastered,
  onMarkMastered,
}: RemediationCardProps) {
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<string, string>
  >({});
  const [solvedIds, setSolvedIds] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<Record<string, string>>({});

  if (!node) {
    return null;
  }

  const { remediation } = node;
  const allSolved = remediation.practiceItems.every(
    (item) => solvedIds[item.id] === true
  );

  const handleAnswer = (itemId: string, choice: string) => {
    const item = remediation.practiceItems.find((i) => i.id === itemId);
    if (!item) return;

    const correct = evaluatePracticeItem(item, choice);
    setSelectedAnswers((prev) => ({ ...prev, [itemId]: choice }));

    if (correct) {
      const nextSolved = { ...solvedIds, [itemId]: true };
      setSolvedIds(nextSolved);
      setFeedback((prev) => ({
        ...prev,
        [itemId]: "Correct. Concept verified.",
      }));

      if (
        remediation.practiceItems.every((it) => nextSolved[it.id] === true) &&
        !isMastered
      ) {
        onMarkMastered(node.id);
      }
    } else {
      setFeedback((prev) => ({
        ...prev,
        [itemId]: `Not quite. Hint: ${item.hint}`,
      }));
    }
  };

  return (
    <motion.div
      key={node.id}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-xl border p-4 ${
        isMastered || allSolved
          ? "border-emerald-500/50 bg-emerald-500/10"
          : "border-rose-500/50 bg-rose-500/10"
      }`}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {isMastered || allSolved ? (
            <CheckCircle2 className="h-4 w-4 text-[var(--status-mastered-text)]" />
          ) : (
            <ShieldAlert className="h-4 w-4 text-[var(--status-gap-text)]" />
          )}
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            {isMastered || allSolved ? "Mastered: " : "Root Gap Remediation: "}
            {node.title}
          </h2>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
          {node.gradeLevel}
        </span>
      </div>

      <div className="space-y-3 text-xs">
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3">
          <div className="mb-1 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--accent-primary)]">
            <BookOpen className="h-3.5 w-3.5" />
            <span>Concept Summary</span>
          </div>
          <p className="leading-relaxed text-[var(--text-primary)]">
            {remediation.conceptSummary}
          </p>
          <div className="mt-2 rounded bg-[var(--bg-canvas)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--text-muted)]">
            <span className="mr-1.5">Worked Example:</span>
            <MathExpression
              expression={remediation.workedExample}
              className="text-[var(--text-primary)]"
            />
          </div>
        </div>

        <div className="space-y-2.5">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            Targeted Practice ({Object.values(solvedIds).filter(Boolean).length}{" "}
            / {remediation.practiceItems.length} solved)
          </p>

          {remediation.practiceItems.map((item, idx) => {
            const isItemSolved = solvedIds[item.id] === true;
            return (
              <div
                key={item.id}
                className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3"
              >
                <p className="font-medium text-[var(--text-primary)]">
                  {idx + 1}. <MathText text={item.question} />
                </p>
                <div className="mt-2 grid grid-cols-2 gap-1.5">
                  {item.options.map((opt) => {
                    const isSelected = selectedAnswers[item.id] === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={isItemSolved}
                        onClick={() => handleAnswer(item.id, opt)}
                        className={`rounded border px-2.5 py-1.5 text-left font-mono text-[11px] transition-colors ${
                          isItemSolved && item.correctAnswer === opt
                            ? "border-emerald-500 bg-emerald-500/20 text-[var(--status-mastered-text)]"
                            : isSelected
                              ? "border-rose-500 bg-rose-500/15 text-[var(--text-primary)]"
                              : "border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                        }`}
                      >
                        <MathText text={opt} />
                      </button>
                    );
                  })}
                </div>
                {feedback[item.id] ? (
                  <p
                    className={`mt-2 flex items-center gap-1.5 text-[11px] ${
                      isItemSolved
                        ? "text-[var(--status-mastered-text)]"
                        : "text-[var(--status-suspected-text)]"
                    }`}
                  >
                    <Lightbulb className="h-3 w-3 shrink-0" />
                    <span>{feedback[item.id]}</span>
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
