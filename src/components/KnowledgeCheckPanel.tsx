"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Play, RotateCcw, Target, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { MathText } from "./MathExpression";
import { evaluateProbeResponse } from "@/lib/graph/traversal";
import { KnowledgeNode, MicroProbe, NodeState } from "@/types/graph";

interface CheckQuestion {
  node: KnowledgeNode;
  probe: MicroProbe;
}

interface CheckResult {
  nodeId: string;
  nodeTitle: string;
  question: string;
  studentAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
}

interface KnowledgeCheckPanelProps {
  nodes: KnowledgeNode[];
  initialNodeId?: string | null;
  onBatchComplete: (
    results: Array<{ nodeId: string; isCorrect: boolean }>,
    updatedStates: Record<string, NodeState>
  ) => void;
}

const ADAPTIVE_NODE_IDS = [
  "quadratic_formula",
  "discriminant_roots",
  "square_of_binomial",
  "exponent_rules_basic",
  "fraction_addition_unlike",
];

export function KnowledgeCheckPanel({
  nodes,
  initialNodeId = null,
  onBatchComplete,
}: KnowledgeCheckPanelProps) {
  const availableQuestions = useMemo<CheckQuestion[]>(() => {
    const items: CheckQuestion[] = [];
    for (const node of nodes) {
      if (node.probes.length > 0) {
        items.push({ node, probe: node.probes[0] });
      }
    }
    return items;
  }, [nodes]);

  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    initialNodeId ?? "adaptive"
  );
  const [started, setStarted] = useState(Boolean(initialNodeId));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [results, setResults] = useState<CheckResult[]>([]);

  const activeQueue = useMemo(() => {
    if (selectedNodeId === "adaptive") {
      const prioritized = availableQuestions.filter((q) =>
        ADAPTIVE_NODE_IDS.includes(q.node.id)
      );
      return prioritized.length > 0
        ? prioritized.slice(0, 5)
        : availableQuestions.slice(0, 5);
    }
    const match = availableQuestions.find((q) => q.node.id === selectedNodeId);
    return match ? [match] : availableQuestions.slice(0, 5);
  }, [availableQuestions, selectedNodeId]);

  const currentQuestion = activeQueue[currentIndex] ?? null;
  const isFinished = started && currentIndex >= activeQueue.length;

  const handleStart = () => {
    setStarted(true);
    setCurrentIndex(0);
    setResults([]);
  };

  const handleSelectOption = (option: string) => {
    if (!currentQuestion) return;

    const isCorrect = evaluateProbeResponse(currentQuestion.probe, option);

    const nextResults: CheckResult[] = [
      ...results,
      {
        nodeId: currentQuestion.node.id,
        nodeTitle: currentQuestion.node.title,
        question: currentQuestion.probe.question,
        studentAnswer: option,
        correctAnswer: currentQuestion.probe.correctAnswer,
        isCorrect,
      },
    ];

    setResults(nextResults);
    const nextIdx = currentIndex + 1;
    setCurrentIndex(nextIdx);

    if (nextIdx >= activeQueue.length) {
      const updatedStates: Record<string, NodeState> = {};
      for (const r of nextResults) {
        updatedStates[r.nodeId] = r.isCorrect ? "mastered" : "gap";
      }
      onBatchComplete(
        nextResults.map((r) => ({ nodeId: r.nodeId, isCorrect: r.isCorrect })),
        updatedStates
      );
    }
  };

  return (
    <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5">
      <div className="mb-4 flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
        <div className="flex items-center gap-2">
          <Target className="h-4 w-4 text-[var(--accent-primary)]" />
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Knowledge Check Mode
          </h2>
        </div>
        <span className="font-mono text-[11px] text-[var(--text-muted)]">
          {activeQueue.length} item{activeQueue.length === 1 ? "" : "s"}
        </span>
      </div>

      {!started ? (
        <div className="space-y-4">
          <p className="text-xs leading-relaxed text-[var(--text-muted)]">
            Run a quick prerequisite check without submitting a full solution.
            Correct answers mark nodes emerald on your Understanding Map; misses
            highlight foundational gaps in crimson.
          </p>

          <div className="space-y-1.5">
            <label
              htmlFor="knowledge-check-scope"
              className="block font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]"
            >
              Check Scope
            </label>
            <select
              id="knowledge-check-scope"
              value={selectedNodeId}
              onChange={(e) => setSelectedNodeId(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            >
              <option value="adaptive">
                Adaptive 5-Node Prerequisite Check
              </option>
              {availableQuestions.map((q) => (
                <option key={q.node.id} value={q.node.id}>
                  Single Node: {q.node.title} ({q.node.gradeLevel})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleStart}
            disabled={activeQueue.length === 0}
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-secondary)] disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5" />
            <span>Start Knowledge Check</span>
          </button>
        </div>
      ) : !isFinished && currentQuestion ? (
        <motion.div
          key={currentQuestion.probe.id}
          initial={{ opacity: 0, x: 8 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-4"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono text-[var(--accent-primary)]">
              Question {currentIndex + 1} of {activeQueue.length}
            </span>
            <span className="text-[var(--text-muted)]">
              Node: {currentQuestion.node.title}
            </span>
          </div>

          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 text-sm font-medium text-[var(--text-primary)]">
            <MathText text={currentQuestion.probe.question} />
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            {currentQuestion.probe.options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => handleSelectOption(opt)}
                className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-3 py-2 text-left font-mono text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft)]"
              >
                <MathText text={opt} />
              </button>
            ))}
          </div>
        </motion.div>
      ) : (
        <div className="space-y-4">
          <div className="space-y-2">
            {results.map((r) => (
              <div
                key={r.nodeId}
                className="flex items-start justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-xs"
              >
                <div>
                  <p className="font-semibold text-[var(--text-primary)]">
                    {r.nodeTitle}
                  </p>
                  <p className="mt-0.5 text-[var(--text-muted)]">
                    Your answer: {r.studentAnswer} (Expected: {r.correctAnswer})
                  </p>
                </div>
                {r.isCorrect ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--status-mastered-text)]" />
                ) : (
                  <XCircle className="h-4 w-4 shrink-0 text-[var(--status-gap-text)]" />
                )}
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleStart}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Run Again</span>
          </button>
        </div>
      )}
    </div>
  );
}
