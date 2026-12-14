"use client";

import {
  ArrowLeft,
  Compass,
  Cpu,
  GitCompare,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Target,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { BrandLogo } from "./BrandLogo";
import { DemoPresetsBar } from "./DemoPresetsBar";
import { FocusModeToggle } from "./FocusModeToggle";
import { KnowledgeCheckPanel } from "./KnowledgeCheckPanel";
import { MasteryHud } from "./MasteryHud";
import { MathInputToolbar } from "./MathInputToolbar";
import { ProbePanel } from "./ProbePanel";
import { useProgress } from "./ProgressProvider";
import { RemediationCard } from "./RemediationCard";
import { ThemeToggle } from "./ThemeToggle";
import { UnderstandingMap } from "./UnderstandingMap";
import {
  getKnowledgeNodeMap,
  loadDemoPresets,
  loadKnowledgeGraph,
  loadMisconceptions,
} from "@/lib/graph/loader";
import {
  initializeDiagnosticSession,
  submitProbeAnswer,
} from "@/lib/graph/traversal";
import { DiagnoseApiResponse } from "@/types/diagnosis";
import { DemoPreset, NodeState } from "@/types/graph";
import { DiagnosticSession } from "@/types/session";

export function WorkspaceClient() {
  const searchParams = useSearchParams();
  const initialMode = searchParams.get("mode") === "check" ? "check" : "diagnose";
  const initialPresetId = searchParams.get("preset");

  const nodes = useMemo(() => loadKnowledgeGraph(), []);
  const misconceptions = useMemo(() => loadMisconceptions(), []);
  const nodeMap = useMemo(() => getKnowledgeNodeMap(), []);
  const presets = useMemo(() => loadDemoPresets(), []);
  const {
    progress,
    recordProbeOutcome,
    recordKnowledgeCheckBatch,
    recordRootGapResolved,
  } = useProgress();

  const initialPreset = useMemo(
    () => presets.find((p) => p.id === initialPresetId) ?? presets[0] ?? null,
    [presets, initialPresetId]
  );

  const [mode, setMode] = useState<"diagnose" | "check">(initialMode);
  const [focusMode, setFocusMode] = useState(false);
  const [activePresetId, setActivePresetId] = useState<string | null>(
    initialPreset?.id ?? null
  );
  const [problem, setProblem] = useState(
    initialPreset?.problem ?? "Solve for x: 2x^2 - 5x - 3 = 0"
  );
  const [steps, setSteps] = useState<string[]>(
    initialPreset?.steps ?? [
      "a = 2, b = -5, c = -3",
      "D = (-5)^2 - 4(2)(-3)",
      "D = -25 + 24 = -1",
    ]
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] =
    useState<DiagnoseApiResponse | null>(null);
  const [session, setSession] = useState<DiagnosticSession | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [checkTargetNodeId, setCheckTargetNodeId] = useState<string | null>(
    null
  );
  const [checkStates, setCheckStates] = useState<Record<string, NodeState>>({});

  const mergedNodeStates = useMemo(() => {
    const map: Record<string, NodeState> = {};
    for (const node of nodes) {
      map[node.id] = "unknown";
    }
    for (const id of progress.masteredNodeIds) {
      if (map[id]) map[id] = "mastered";
    }
    for (const id of progress.gapNodeIds) {
      if (map[id]) map[id] = "gap";
    }
    for (const [id, state] of Object.entries(checkStates)) {
      map[id] = state;
    }
    if (session) {
      for (const [id, state] of Object.entries(session.nodeStates)) {
        if (state !== "unknown") {
          map[id] = state;
        }
      }
    }
    return map;
  }, [
    nodes,
    progress.masteredNodeIds,
    progress.gapNodeIds,
    checkStates,
    session,
  ]);

  const activeNode = session?.activeNodeId
    ? (nodeMap.get(session.activeNodeId) ?? null)
    : null;
  const activeProbe =
    activeNode?.probes.find((p) => p.id === session?.activeProbeId) ?? null;

  const inspectedNodeId = selectedNodeId ?? session?.rootGapNodeId ?? null;
  const inspectedNode = inspectedNodeId
    ? (nodeMap.get(inspectedNodeId) ?? null)
    : null;

  const runAnalysis = async (targetProblem: string, targetSteps: string[]) => {
    const cleanedSteps = targetSteps.map((s) => s.trim()).filter(Boolean);
    if (!targetProblem.trim() || cleanedSteps.length === 0) {
      setErrorMessage("Enter a problem statement and at least one step.");
      return;
    }

    setIsAnalyzing(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          problem: targetProblem.trim(),
          steps: cleanedSteps,
        }),
      });

      const data = (await response.json()) as DiagnoseApiResponse & {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error ?? "Diagnostic request failed.");
      }

      setAnalysisResult(data);
      const nextSession = initializeDiagnosticSession({
        sessionId: `sess_${Date.now()}`,
        problem: targetProblem.trim(),
        steps: cleanedSteps,
        diagnosis: data.diagnosis,
        nodes,
      });
      setSession(nextSession);
      setSelectedNodeId(nextSession.activeNodeId);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to analyze solution."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectPreset = (preset: DemoPreset) => {
    setMode("diagnose");
    setActivePresetId(preset.id);
    setProblem(preset.problem);
    setSteps([...preset.steps]);
    setAnalysisResult(null);
    setSession(null);
    setSelectedNodeId(null);
    setErrorMessage(null);
  };

  const handleCompareStudents = () => {
    const nextPresetId =
      activePresetId === "case-a-sign-error"
        ? "case-b-fraction-root"
        : "case-a-sign-error";
    const target = presets.find((p) => p.id === nextPresetId);
    if (!target) return;

    handleSelectPreset(target);
    void runAnalysis(target.problem, target.steps);
  };

  const handleResetSession = () => {
    setAnalysisResult(null);
    setSession(null);
    setSelectedNodeId(null);
    setCheckStates({});
    setErrorMessage(null);
  };

  const handleProbeSubmit = (answer: string) => {
    if (!session || !session.activeNodeId) return;
    const prevNodeId = session.activeNodeId;
    const nextSession = submitProbeAnswer({
      session,
      studentAnswer: answer,
      nodes,
    });
    const lastRecord =
      nextSession.probeHistory[nextSession.probeHistory.length - 1];
    if (lastRecord) {
      recordProbeOutcome(prevNodeId, lastRecord.isCorrect);
    }
    setSession(nextSession);
    if (nextSession.rootGapNodeId) {
      setSelectedNodeId(nextSession.rootGapNodeId);
    }
  };

  const handleMarkRemediationMastered = (nodeId: string) => {
    recordRootGapResolved(nodeId);
    if (session) {
      setSession({
        ...session,
        phase: "completed",
        nodeStates: {
          ...session.nodeStates,
          [nodeId]: "mastered",
        },
        remediationCompletedIds: [...session.remediationCompletedIds, nodeId],
      });
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {!focusMode ? (
        <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/90 backdrop-blur-md">
          <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Overview</span>
              </Link>
              <div className="flex items-center gap-2">
                <BrandLogo size={26} />
                <span className="text-sm font-semibold tracking-tight">
                  Workspace
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <MasteryHud totalNodes={nodes.length} />
              <FocusModeToggle
                focusMode={focusMode}
                onToggleFocusMode={() => setFocusMode((prev) => !prev)}
              />
              <ThemeToggle />
            </div>
          </div>
        </header>
      ) : (
        <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 sm:px-6">
          <div className="mx-auto flex max-w-7xl items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-wider text-[var(--accent-primary)]">
              Focus Mode Active
            </span>
            <FocusModeToggle
              focusMode={focusMode}
              onToggleFocusMode={() => setFocusMode((prev) => !prev)}
            />
          </div>
        </div>
      )}

      <main className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6">
        {!focusMode ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1">
                <button
                  type="button"
                  onClick={() => setMode("diagnose")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    mode === "diagnose"
                      ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Compass className="h-3.5 w-3.5" />
                  <span>Step-by-Step Diagnosis</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCheckTargetNodeId(null);
                    setMode("check");
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    mode === "check"
                      ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Target className="h-3.5 w-3.5" />
                  <span>Knowledge Check</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleCompareStudents}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)]"
              >
                <GitCompare className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                <span>
                  {activePresetId === "case-a-sign-error"
                    ? "Compare: Run Student B"
                    : "Compare: Run Student A"}
                </span>
              </button>

              <button
                type="button"
                onClick={handleResetSession}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Session</span>
              </button>
            </div>

            <DemoPresetsBar
              presets={presets}
              activePresetId={activePresetId}
              onSelectPreset={handleSelectPreset}
            />
          </div>
        ) : null}

        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            {mode === "check" ? (
              <KnowledgeCheckPanel
                key={checkTargetNodeId ?? "adaptive"}
                nodes={nodes}
                initialNodeId={checkTargetNodeId}
                onBatchComplete={(results, updatedStates) => {
                  recordKnowledgeCheckBatch(results);
                  setCheckStates((prev) => ({ ...prev, ...updatedStates }));
                }}
              />
            ) : (
              <>
                <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4">
                  <label
                    htmlFor="workspace-problem"
                    className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]"
                  >
                    Target Problem
                  </label>
                  <input
                    id="workspace-problem"
                    type="text"
                    value={problem}
                    onChange={(e) => {
                      setActivePresetId(null);
                      setProblem(e.target.value);
                    }}
                    className="mb-4 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />

                  <div className="mb-2 flex items-center justify-between">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      Student Solution Steps
                    </p>
                    <button
                      type="button"
                      onClick={() => setSteps((prev) => [...prev, ""])}
                      className="inline-flex items-center gap-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                    >
                      <Plus className="h-3 w-3" />
                      <span>Add Step</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {steps.map((stepValue, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                          <span className="font-mono">Step {idx + 1}</span>
                          {steps.length > 1 ? (
                            <button
                              type="button"
                              onClick={() =>
                                setSteps((prev) =>
                                  prev.filter((_, i) => i !== idx)
                                )
                              }
                              aria-label={`Remove step ${idx + 1}`}
                              className="text-[var(--text-muted)] hover:text-[var(--status-gap-text)]"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          ) : null}
                        </div>
                        <MathInputToolbar
                          value={stepValue}
                          onChange={(nextVal) => {
                            setActivePresetId(null);
                            setSteps((prev) =>
                              prev.map((s, i) => (i === idx ? nextVal : s))
                            );
                          }}
                          placeholder={`Enter step ${idx + 1}...`}
                        />
                      </div>
                    ))}
                  </div>

                  {errorMessage ? (
                    <p className="mt-3 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-[var(--status-gap-text)]">
                      {errorMessage}
                    </p>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => void runAnalysis(problem, steps)}
                    disabled={isAnalyzing}
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2.5 text-xs font-semibold text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-secondary)] disabled:opacity-60"
                  >
                    <Search className="h-3.5 w-3.5" />
                    <span>
                      {isAnalyzing
                        ? "Analyzing Steps..."
                        : "Analyze Steps & Trace Root Gap"}
                    </span>
                  </button>
                </div>

                {analysisResult ? (
                  <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 text-xs">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--accent-primary)]">
                        <Cpu className="h-3 w-3" />
                        <span>
                          {analysisResult.mode === "gemini"
                            ? "Gemini 3.5 Flash-Lite (Live)"
                            : "Deterministic Engine (Demo Mode)"}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--status-mastered-text)]">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        <span>
                          {analysisResult.quoteVerification.verified
                            ? `Quote Verified (Step ${analysisResult.quoteVerification.matchedStepIndex})`
                            : "Quote Unverified"}
                        </span>
                      </span>
                    </div>
                    <p className="leading-relaxed text-[var(--text-primary)]">
                      {analysisResult.diagnosis.summary}
                    </p>
                    {analysisResult.diagnosis.evidence_quote ? (
                      <p className="mt-2 rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--text-muted)]">
                        Evidence: &ldquo;{analysisResult.diagnosis.evidence_quote}
                        &rdquo;
                      </p>
                    ) : null}
                  </div>
                ) : null}

                <ProbePanel
                  activeNodeTitle={activeNode?.title ?? null}
                  activeProbe={activeProbe}
                  probeHistory={session?.probeHistory ?? []}
                  probesAsked={session?.probesAsked ?? 0}
                  maxProbes={session?.maxProbes ?? 5}
                  onSubmitAnswer={handleProbeSubmit}
                />

                <RemediationCard
                  key={inspectedNode?.id ?? "none"}
                  node={inspectedNode}
                  isMastered={
                    inspectedNode
                      ? mergedNodeStates[inspectedNode.id] === "mastered"
                      : false
                  }
                  onMarkMastered={handleMarkRemediationMastered}
                />
              </>
            )}
          </div>

          <div className="lg:col-span-7">
            <UnderstandingMap
              nodes={nodes}
              misconceptions={misconceptions}
              nodeStates={mergedNodeStates}
              symptomToRootPath={session?.symptomToRootPath ?? []}
              rootGapNodeId={session?.rootGapNodeId ?? null}
              selectedNodeId={selectedNodeId}
              onSelectNode={(nodeId) => setSelectedNodeId(nodeId)}
              onRunQuickProbe={(nodeId) => {
                setCheckTargetNodeId(nodeId);
                setMode("check");
              }}
              onOpenRemediation={(nodeId) => {
                setMode("diagnose");
                setSelectedNodeId(nodeId);
              }}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
