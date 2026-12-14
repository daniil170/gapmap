"use client";

import { KnowledgeNode, NodeState } from "@/types/graph";

interface UnderstandingMapProps {
  nodes: KnowledgeNode[];
  nodeStates: Record<string, NodeState>;
  symptomToRootPath: string[];
  rootGapNodeId: string | null;
}

export function UnderstandingMap({
  nodes,
  nodeStates,
  symptomToRootPath,
  rootGapNodeId,
}: UnderstandingMapProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-900">
          Understanding Map
        </h2>
        <span className="text-xs text-slate-500">
          {nodes.length} nodes loaded
        </span>
      </div>
      <p className="text-xs text-slate-500">
        Interactive React Flow prerequisite graph placeholder. Root gap:{" "}
        {rootGapNodeId ?? "none"} | Path length: {symptomToRootPath.length} |{" "}
        Tracked states: {Object.keys(nodeStates).length}
      </p>
    </div>
  );
}
