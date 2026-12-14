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
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useMemo } from "react";
import { KnowledgeNode, NodeState } from "@/types/graph";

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
    border: "border-emerald-500/80",
    bg: "bg-emerald-500/15",
    badge: "text-emerald-400",
    dot: "bg-emerald-400",
  },
  suspected: {
    border: "border-amber-500/90",
    bg: "bg-amber-500/15",
    badge: "text-amber-400",
    dot: "bg-amber-400 animate-pulse",
  },
  gap: {
    border: "border-rose-500",
    bg: "bg-rose-500/20",
    badge: "text-rose-400",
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
      className={`min-w-[170px] max-w-[195px] rounded-xl border px-3 py-2 shadow-md transition-all ${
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
          {data.isRootGap ? "ROOT GAP" : data.state}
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
  nodeStates: Record<string, NodeState>;
  symptomToRootPath: string[];
  rootGapNodeId: string | null;
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
}

export function UnderstandingMap({
  nodes,
  nodeStates,
  symptomToRootPath,
  rootGapNodeId,
  selectedNodeId,
  onSelectNode,
}: UnderstandingMapProps) {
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
            isRootGap: rootGapNodeId === n.id,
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
            color: isHighlighted ? "#EF4444" : "#475569",
          },
          style: {
            stroke: isHighlighted ? "#EF4444" : "#334155",
            strokeWidth: isHighlighted ? 2.5 : 1.2,
            opacity: isHighlighted ? 1 : 0.65,
          },
        });
      }
    }
    return edges;
  }, [nodes, symptomToRootPath]);

  return (
    <div className="flex h-[620px] flex-col rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)]">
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

        <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-wider">
          <span className="inline-flex items-center gap-1.5 text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Mastered
          </span>
          <span className="inline-flex items-center gap-1.5 text-amber-400">
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            Suspected
          </span>
          <span className="inline-flex items-center gap-1.5 text-rose-400">
            <span className="h-2 w-2 rounded-full bg-rose-500" />
            Root Gap
          </span>
          <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
            <span className="h-2 w-2 rounded-full bg-slate-500" />
            Unknown
          </span>
        </div>
      </div>

      <div className="flex-1 bg-[var(--bg-canvas)]">
        <ReactFlow
          nodes={flowNodes}
          edges={flowEdges}
          nodeTypes={NODE_TYPES}
          onNodeClick={(_, node) => onSelectNode(node.id)}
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
              return "#475569";
            }}
          />
        </ReactFlow>
      </div>
    </div>
  );
}
