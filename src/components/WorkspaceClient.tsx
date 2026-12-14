"use client";

import { ArrowLeft, Compass, Target } from "lucide-react";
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
import { loadDemoPresets, loadKnowledgeGraph } from "@/lib/graph/loader";
import { NodeState } from "@/types/graph";

export function WorkspaceClient() {
  const searchParams = useSearchParams();
  const initialMode = searchParams.get("mode") === "check" ? "check" : "diagnose";
  const initialPresetId = searchParams.get("preset");

  const nodes = useMemo(() => loadKnowledgeGraph(), []);
  const presets = useMemo(() => loadDemoPresets(), []);
  const { progress, recordKnowledgeCheckBatch, recordRootGapResolved } =
    useProgress();

  const initialPreset = useMemo(
    () => presets.find((p) => p.id === initialPresetId) ?? presets[0] ?? null,
    [presets, initialPresetId]
  );

  const [mode, setMode] = useState<"diagnose" | "check">(initialMode);
  const [focusMode, setFocusMode] = useState(false);
  const [problem, setProblem] = useState(
    initialPreset?.problem ?? "Solve for x: 2x^2 - 5x - 3 = 0"
  );
  const [stepDraft, setStepDraft] = useState(
    initialPreset?.steps[initialPreset.steps.length - 1] ?? ""
  );
  const [liveNodeStates, setLiveNodeStates] = useState<
    Record<string, NodeState>
  >({});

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
    for (const [id, state] of Object.entries(liveNodeStates)) {
      map[id] = state;
    }
    return map;
  }, [nodes, progress.masteredNodeIds, progress.gapNodeIds, liveNodeStates]);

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
                onClick={() => setMode("check")}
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

            <DemoPresetsBar
              presets={presets}
              onSelectPreset={(preset) => {
                setMode("diagnose");
                setProblem(preset.problem);
                setStepDraft(preset.steps[preset.steps.length - 1] ?? "");
              }}
            />
          </div>
        ) : null}

        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            {mode === "check" ? (
              <KnowledgeCheckPanel
                nodes={nodes}
                onBatchComplete={(results, updatedStates) => {
                  recordKnowledgeCheckBatch(results);
                  setLiveNodeStates((prev) => ({ ...prev, ...updatedStates }));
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
                    onChange={(e) => setProblem(e.target.value)}
                    className="mb-4 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                  />

                  <p className="mb-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                    Student Solution Step
                  </p>
                  <MathInputToolbar
                    value={stepDraft}
                    onChange={setStepDraft}
                  />
                </div>

                <ProbePanel
                  activeNodeTitle={null}
                  activeProbe={null}
                  probeHistory={[]}
                  probesAsked={0}
                  maxProbes={5}
                  onSubmitAnswer={() => undefined}
                />

                <RemediationCard
                  node={null}
                  remediation={null}
                  onMarkMastered={recordRootGapResolved}
                />
              </>
            )}
          </div>

          <div className="lg:col-span-7">
            <UnderstandingMap
              nodes={nodes}
              nodeStates={mergedNodeStates}
              symptomToRootPath={[]}
              rootGapNodeId={null}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
