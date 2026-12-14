"use client";

import { KnowledgeNode, NodeState } from "@/types/graph";

interface UnderstandingMapProps {
  nodes: KnowledgeNode[];
  nodeStates: Record<string, NodeState>;
  symptomToRootPath: string[];
  rootGapNodeId: string | null;
}

const STATUS_BADGE_STYLES: Record<NodeState, string> = {
  mastered: "border-emerald-500/40 bg-emerald-500/10 text-emerald-400",
  suspected: "border-amber-500/40 bg-amber-500/10 text-amber-400",
  gap: "border-rose-500/40 bg-rose-500/10 text-rose-400",
  unknown:
    "border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-muted)]",
};

export function UnderstandingMap({
  nodes,
  nodeStates,
  symptomToRootPath,
  rootGapNodeId,
}: UnderstandingMapProps) {
  return (
    <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5">
      <div className="mb-3 flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Understanding Map
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Root gap: {rootGapNodeId ?? "none"} | Path nodes:{" "}
            {symptomToRootPath.length}
          </p>
        </div>
        <span className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-muted)]">
          {nodes.length} nodes
        </span>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        {nodes.map((node) => {
          const state = nodeStates[node.id] ?? "unknown";
          return (
            <div
              key={node.id}
              className={`rounded-lg border p-3 transition-colors ${STATUS_BADGE_STYLES[state]}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  {node.title}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider">
                  {state}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                {node.gradeLevel}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
