"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Play, RotateCcw, Target, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { evaluateProbeResponse } from "@/lib/graph/traversal";
import { KnowledgeNode, MicroProbe, NodeState } from "@/types/graph";

interface CheckQuestion {
  node: KnowledgeNode;
  probe: MicroProbe;
}

interface CheckResult {
  nodeId: string;
  nodeTitle: string;
  prompt: string;
  studentAnswer: string;
  expectedAnswer: string;
  isCorrect: boolean;
}

interface KnowledgeCheckPanelProps {
  nodes: KnowledgeNode[];
  onBatchComplete: (
    results: Array<{ nodeId: string; isCorrect: boolean }>,
    updatedStates: Record<string, NodeState>
  ) => void;
}

export function KnowledgeCheckPanel({
  nodes,
  onBatchComplete,
}: KnowledgeCheckPanelProps) {
  const availableQuestions = useMemo<CheckQuestion[]>(() => {
    const items: CheckQuestion[] = [];
    for (const node of nodes) {
      if (node.probes.length > 0) {
        items.push({ node, probe: node.probes[0] });
      }
    }
    return items.slice(0, 5);
  }, [nodes]);

  const [selectedNodeId, setSelectedNodeId] = useState<string>("adaptive");
  const [started, setStarted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answerInput, setAnswerInput] = useState("");
  const [results, setResults] = useState<CheckResult[]>([]);

  const activeQueue = useMemo(() => {
    if (selectedNodeId === "adaptive") return availableQuestions;
    const match = availableQuestions.find((q) => q.node.id === selectedNodeId);
    return match ? [match] : availableQuestions;
  }, [availableQuestions, selectedNodeId]);

  const currentQuestion = activeQueue[currentIndex] ?? null;
  const isFinished = started && currentIndex >= activeQueue.length;

  const handleStart = () => {
    setStarted(true);
    setCurrentIndex(0);
    setAnswerInput("");
    setResults([]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentQuestion || !answerInput.trim()) return;

    const isCorrect = evaluateProbeResponse(
      currentQuestion.probe,
      answerInput
    );

    const nextResults: CheckResult[] = [
      ...results,
      {
        nodeId: currentQuestion.node.id,
        nodeTitle: currentQuestion.node.title,
        prompt: currentQuestion.probe.prompt,
        studentAnswer: answerInput.trim(),
        expectedAnswer: currentQuestion.probe.expectedAnswer,
        isCorrect,
      },
    ];

    setResults(nextResults);
    setAnswerInput("");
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
            Correct answers mark nodes green on your Understanding Map; misses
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
                Adaptive Prerequisite Check (Up to 5 Nodes)
              </option>
              {availableQuestions.map((q) => (
                <option key={q.node.id} value={q.node.id}>
                  Single Node: {q.node.title}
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
        <motion.form
          key={currentQuestion.probe.id}
          initial={{ opacity: 0, x: 8 }}
          animate={{ opacity: 1, x: 0 }}
          onSubmit={handleSubmit}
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
            {currentQuestion.probe.prompt}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={answerInput}
              onChange={(e) => setAnswerInput(e.target.value)}
              placeholder="Enter your answer..."
              className="flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-secondary)]"
            >
              Check
            </button>
          </div>
        </motion.form>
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
                    Your answer: {r.studentAnswer} (Expected: {r.expectedAnswer})
                  </p>
                </div>
                {r.isCorrect ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                ) : (
                  <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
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
