"use client";

import {
  Background,
  Controls,
  Edge,
  Handle,
  MarkerType,
  MiniMap,
  Node,
  NodeProps,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Crosshair, Maximize2, BookOpen, Play, X } from "lucide-react";
import { useMemo } from "react";
import { KnowledgeNode, Misconception, NodeState } from "@/types/graph";

interface ConceptNodeData extends Record<string, unknown> {
  label: string;
  gradeLevel: string;
  layer: number;
  state: NodeState;
  isRootGap: boolean;
  isSelected: boolean;
}

const STATE_STYLES: Record<
  NodeState,
  { border: string; bg: string; badge: string; dot: string }
> = {
  mastered: {
    border: "border-emerald-500",
    bg: "bg-[var(--bg-surface)] shadow-emerald-500/10",
    badge: "text-[var(--status-mastered-text)]",
    dot: "bg-emerald-500",
  },
  suspected: {
    border: "border-amber-500",
    bg: "bg-[var(--bg-surface)] shadow-amber-500/10",
    badge: "text-[var(--status-suspected-text)]",
    dot: "bg-amber-500 animate-pulse",
  },
  gap: {
    border: "border-rose-500",
    bg: "bg-[var(--bg-surface)] shadow-rose-500/15",
    badge: "text-[var(--status-gap-text)]",
    dot: "bg-rose-500",
  },
  unknown: {
    border: "border-[var(--border-strong)]",
    bg: "bg-[var(--bg-surface)]",
    badge: "text-[var(--text-muted)]",
    dot: "bg-slate-500",
  },
};

function ConceptNode({ data }: NodeProps<Node<ConceptNodeData>>) {
  const styles = STATE_STYLES[data.state];

  return (
    <div
      title={`${data.label} (${data.gradeLevel})`}
      className={`min-w-[172px] max-w-[196px] rounded-xl border px-3 py-2 shadow-md transition-all ${
        styles.border
      } ${styles.bg} ${
        data.isSelected ? "ring-2 ring-[var(--accent-primary)]" : ""
      }`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!h-2 !w-2 !border-0 !bg-[var(--border-strong)]"
      />
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[9px] uppercase tracking-wider text-[var(--text-muted)]">
          L{data.layer} • {data.gradeLevel}
        </span>
        <span className={`h-2 w-2 rounded-full ${styles.dot}`} />
      </div>
      <p className="mt-1 text-xs font-semibold leading-snug text-[var(--text-primary)]">
        {data.label}
      </p>
      <div className="mt-1 flex items-center justify-between">
        <span
          className={`font-mono text-[9px] uppercase tracking-wider ${styles.badge}`}
        >
          {data.isRootGap
            ? "ROOT GAP"
            : data.state === "unknown"
              ? "UNEXPLORED"
              : data.state}
        </span>
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-2 !w-2 !border-0 !bg-[var(--border-strong)]"
      />
    </div>
  );
}

const NODE_TYPES = {
  concept: ConceptNode,
};

interface UnderstandingMapProps {
  nodes: KnowledgeNode[];
  misconceptions: Misconception[];
  nodeStates: Record<string, NodeState>;
  symptomToRootPath: string[];
  rootGapNodeId: string | null;
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string | null) => void;
  onRunQuickProbe: (nodeId: string) => void;
  onOpenRemediation: (nodeId: string) => void;
}

function UnderstandingMapInner({
  nodes,
  misconceptions,
  nodeStates,
  symptomToRootPath,
  rootGapNodeId,
  selectedNodeId,
  onSelectNode,
  onRunQuickProbe,
  onOpenRemediation,
}: UnderstandingMapProps) {
  const { fitView } = useReactFlow();

  const nodeMap = useMemo(
    () => new Map(nodes.map((n) => [n.id, n])),
    [nodes]
  );

  const selectedNode = selectedNodeId
    ? (nodeMap.get(selectedNodeId) ?? null)
    : null;

  const selectedMisconceptions = useMemo(() => {
    if (!selectedNode) return [];
    return misconceptions.filter(
      (m) =>
        selectedNode.misconceptions.includes(m.id) ||
        m.targetNodeId === selectedNode.id
    );
  }, [selectedNode, misconceptions]);

  const flowNodes = useMemo<Node<ConceptNodeData>[]>(() => {
    const byLayer = new Map<number, KnowledgeNode[]>();
    for (const layer of [4, 3, 2, 1]) {
      byLayer.set(layer, []);
    }
    for (const n of nodes) {
      byLayer.get(n.layer)?.push(n);
    }

    const layerY: Record<number, number> = {
      4: 0,
      3: 165,
      2: 330,
      1: 495,
    };

    const result: Node<ConceptNodeData>[] = [];
    for (const [layer, layerNodes] of byLayer.entries()) {
      const spacingX = 225;
      const totalWidth = (layerNodes.length - 1) * spacingX;
      const startX = -totalWidth / 2;

      layerNodes.forEach((n, index) => {
        result.push({
          id: n.id,
          type: "concept",
          position: {
            x: startX + index * spacingX,
            y: layerY[layer] ?? 0,
          },
          data: {
            label: n.title,
            gradeLevel: n.gradeLevel,
            layer: n.layer,
            state: nodeStates[n.id] ?? "unknown",
            isRootGap:
              rootGapNodeId === n.id &&
              (nodeStates[n.id] ?? "unknown") === "gap",
            isSelected: selectedNodeId === n.id,
          },
        });
      });
    }
    return result;
  }, [nodes, nodeStates, rootGapNodeId, selectedNodeId]);

  const flowEdges = useMemo<Edge[]>(() => {
    const pathPairs = new Set<string>();
    for (let i = 0; i < symptomToRootPath.length - 1; i++) {
      pathPairs.add(`${symptomToRootPath[i]}->${symptomToRootPath[i + 1]}`);
    }

    const edges: Edge[] = [];
    for (const node of nodes) {
      for (const prereqId of node.prerequisites) {
        const isHighlighted = pathPairs.has(`${node.id}->${prereqId}`);
        edges.push({
          id: `${node.id}-${prereqId}`,
          source: node.id,
          target: prereqId,
          animated: isHighlighted,
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: isHighlighted ? "#EF4444" : "#64748B",
          },
          style: {
            stroke: isHighlighted ? "#EF4444" : "#475569",
            strokeWidth: isHighlighted ? 2.5 : 1.2,
            opacity: isHighlighted ? 1 : 0.55,
          },
        });
      }
    }
    return edges;
  }, [nodes, symptomToRootPath]);

  const handleFocusActivePath = () => {
    const activeIds =
      symptomToRootPath.length > 0
        ? symptomToRootPath
        : Object.entries(nodeStates)
            .filter(([, s]) => s !== "unknown")
            .map(([id]) => id);

    if (activeIds.length === 0) {
      fitView({ padding: 0.2, duration: 350 });
      return;
    }

    fitView({
      nodes: activeIds.map((id) => ({ id })),
      padding: 0.35,
      duration: 400,
    });
  };

  return (
    <div className="flex flex-col rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Understanding Map
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            {nodes.length}-node Grade 6–9 Algebra Prerequisite DAG • Click any
            node to inspect
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-2.5 font-mono text-[10px] uppercase tracking-wider">
            <span className="inline-flex items-center gap-1 text-[var(--status-mastered-text)]">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Mastered
            </span>
            <span className="inline-flex items-center gap-1 text-[var(--status-suspected-text)]">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              Suspected
            </span>
            <span className="inline-flex items-center gap-1 text-[var(--status-gap-text)]">
              <span className="h-2 w-2 rounded-full bg-rose-500" />
              Root Gap
            </span>
            <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
              <span className="h-2 w-2 rounded-full bg-slate-500" />
              Unexplored
            </span>
          </div>

          <div className="flex items-center gap-1.5 border-l border-[var(--border-hairline)] pl-2">
            <button
              type="button"
              onClick={() => fitView({ padding: 0.2, duration: 350 })}
              className="inline-flex items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 py-1 text-[11px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
            >
              <Maximize2 className="h-3 w-3" />
              <span>Fit View</span>
            </button>
            <button
              type="button"
              onClick={handleFocusActivePath}
              className="inline-flex items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 py-1 text-[11px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)]"
            >
              <Crosshair className="h-3 w-3 text-[var(--accent-primary)]" />
              <span>Focus Path</span>
            </button>
          </div>
        </div>
      </div>

      <div className="h-[520px] bg-[var(--bg-canvas)]">
        <ReactFlow
          nodes={flowNodes}
          edges={flowEdges}
          nodeTypes={NODE_TYPES}
          onNodeClick={(_, node) => onSelectNode(node.id)}
          style={{ background: "var(--bg-canvas)" }}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          minZoom={0.2}
          maxZoom={1.5}
          proOptions={{ hideAttribution: true }}
        >
          <Background gap={20} size={1} color="var(--border-hairline)" />
          <Controls className="!border-[var(--border-hairline)] !bg-[var(--bg-surface)] !text-[var(--text-primary)]" />
          <MiniMap
            pannable
            zoomable
            className="!border-[var(--border-hairline)] !bg-[var(--bg-surface)]"
            nodeColor={(n: Node) => {
              const state = (n.data as ConceptNodeData)?.state;
              if (state === "mastered") return "#10B981";
              if (state === "suspected") return "#F59E0B";
              if (state === "gap") return "#EF4444";
              return "#64748B";
            }}
          />
        </ReactFlow>
      </div>

      {/* Node Inspector Drawer */}
      {selectedNode ? (
        <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent-primary)]">
                  Layer {selectedNode.layer} • {selectedNode.gradeLevel}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  Status: {nodeStates[selectedNode.id] ?? "unknown"}
                </span>
              </div>
              <h3 className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                {selectedNode.title}
              </h3>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                {selectedNode.description}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectNode(null)}
              aria-label="Close node inspector"
              className="rounded-md p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
              Prerequisites:
            </span>
            {selectedNode.prerequisites.length === 0 ? (
              <span className="text-xs text-[var(--text-muted)]">
                Foundational root (none)
              </span>
            ) : (
              selectedNode.prerequisites.map((prereqId) => {
                const prereqNode = nodeMap.get(prereqId);
                return (
                  <button
                    key={prereqId}
                    type="button"
                    onClick={() => onSelectNode(prereqId)}
                    className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                  >
                    {prereqNode?.title ?? prereqId}
                  </button>
                );
              })
            )}
          </div>

          {selectedMisconceptions.length > 0 ? (
            <div className="mt-2.5 space-y-1">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                Linked Misconceptions:
              </span>
              {selectedMisconceptions.map((m) => (
                <p
                  key={m.id}
                  className="text-xs text-[var(--text-muted)]"
                >
                  <span className="font-medium text-[var(--text-primary)]">
                    {m.title}:
                  </span>{" "}
                  {m.exampleError}
                </p>
              ))}
            </div>
          ) : null}

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onRunQuickProbe(selectedNode.id)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-secondary)]"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Run Quick Probe</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenRemediation(selectedNode.id)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)]"
            >
              <BookOpen className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              <span>Open Remediation Lesson</span>
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function UnderstandingMap(props: UnderstandingMapProps) {
  return (
    <ReactFlowProvider>
      <UnderstandingMapInner {...props} />
    </ReactFlowProvider>
  );
}
