"use client";

import dagre from "@dagrejs/dagre";
import {
  Background,
  Controls,
  Edge,
  Handle,
  MarkerType,
  Node,
  NodeProps,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  useReactFlow,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  BookOpen,
  Crosshair,
  Maximize2,
  Minimize2,
  Play,
  ScanSearch,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { KnowledgeNode, Misconception, NodeState } from "@/types/graph";

const NODE_WIDTH = 210;
const NODE_HEIGHT = 86;

interface KnowledgeNodeCardData extends Record<string, unknown> {
  label: string;
  gradeLevel: string;
  layer: number;
  state: NodeState;
  isRootGap: boolean;
  isSelected: boolean;
  isDimmed: boolean;
  isNeighborHighlight: boolean;
}

const CARD_STYLES: Record<
  NodeState,
  {
    border: string;
    accentBar: string;
    badge: string;
    dot: string;
    glow: string;
  }
> = {
  mastered: {
    border: "border-emerald-500/75",
    accentBar: "border-l-emerald-500",
    badge: "text-[var(--status-mastered-text)]",
    dot: "bg-emerald-500",
    glow: "shadow-[0_0_14px_rgba(16,185,129,0.16)]",
  },
  suspected: {
    border: "border-amber-500/85",
    accentBar: "border-l-amber-500",
    badge: "text-[var(--status-suspected-text)]",
    dot: "bg-amber-500 animate-pulse",
    glow: "shadow-[0_0_18px_rgba(245,158,11,0.26)]",
  },
  gap: {
    border: "border-rose-500",
    accentBar: "border-l-rose-500",
    badge: "text-[var(--status-gap-text)]",
    dot: "bg-rose-500",
    glow: "shadow-[0_0_20px_rgba(239,68,68,0.3)]",
  },
  unknown: {
    border: "border-[var(--border-strong)]",
    accentBar: "border-l-slate-500/60",
    badge: "text-[var(--text-muted)]",
    dot: "bg-slate-500",
    glow: "",
  },
};

function KnowledgeNodeCard({ data }: NodeProps<Node<KnowledgeNodeCardData>>) {
  const styles = CARD_STYLES[data.state];

  return (
    <div
      style={{ width: NODE_WIDTH, minHeight: NODE_HEIGHT }}
      className={`rounded-xl border border-l-4 bg-[var(--bg-surface)] px-3 py-2.5 shadow-md transition-all duration-200 ${
        styles.border
      } ${styles.accentBar} ${styles.glow} ${
        data.isSelected
          ? "ring-2 ring-[var(--accent-primary)] ring-offset-1 ring-offset-[var(--bg-canvas)]"
          : data.isNeighborHighlight
            ? "ring-1 ring-[var(--accent-primary)]/70"
            : ""
      } ${data.isDimmed ? "opacity-20" : "opacity-100"}`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!h-2 !w-2 !border-0 !bg-[var(--border-strong)]"
      />

      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-medium text-[var(--text-muted)]">
          L{data.layer} • {data.gradeLevel}
        </span>
        <span className={`h-2 w-2 shrink-0 rounded-full ${styles.dot}`} />
      </div>

      <p className="mt-1 line-clamp-2 text-[13px] font-semibold leading-snug text-[var(--text-primary)]">
        {data.label}
      </p>

      <div className="mt-1.5 flex items-center justify-between">
        <span
          className={`font-mono text-[10px] font-semibold uppercase tracking-wider ${styles.badge}`}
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
  knowledge: KnowledgeNodeCard,
};

function computeDagreLayout(
  visibleNodes: KnowledgeNode[],
  visibleEdges: Array<{ source: string; target: string }>
): Map<string, { x: number; y: number }> {
  const g = new dagre.graphlib.Graph();
  g.setGraph({
    rankdir: "TB",
    nodesep: 48,
    ranksep: 90,
    marginx: 24,
    marginy: 24,
  });
  g.setDefaultEdgeLabel(() => ({}));

  for (const node of visibleNodes) {
    g.setNode(node.id, { width: NODE_WIDTH, height: NODE_HEIGHT });
  }

  for (const edge of visibleEdges) {
    g.setEdge(edge.source, edge.target);
  }

  dagre.layout(g);

  const positions = new Map<string, { x: number; y: number }>();
  for (const node of visibleNodes) {
    const pos = g.node(node.id);
    if (pos) {
      positions.set(node.id, {
        x: pos.x - NODE_WIDTH / 2,
        y: pos.y - NODE_HEIGHT / 2,
      });
    }
  }
  return positions;
}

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
  const [viewMode, setViewMode] = useState<"active" | "all">("active");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);

  const nodeMap = useMemo(
    () => new Map(nodes.map((n) => [n.id, n])),
    [nodes]
  );

  // Determine whether any diagnostic session / check has activated nodes.
  const activeSeedIds = useMemo(() => {
    const seeds = new Set<string>(symptomToRootPath);
    if (seeds.size === 0) {
      for (const [id, state] of Object.entries(nodeStates)) {
        if (state === "suspected" || state === "gap") {
          seeds.add(id);
        }
      }
    }
    return seeds;
  }, [nodeStates, symptomToRootPath]);

  const hasActiveDiagnostic = activeSeedIds.size > 0;

  // Collect transitive prerequisite ancestors of active seed nodes for Active Path mode.
  const visibleNodes = useMemo(() => {
    if (viewMode === "all" || !hasActiveDiagnostic) {
      return nodes;
    }

    const included = new Set<string>();
    const queue = Array.from(activeSeedIds);

    while (queue.length > 0) {
      const currentId = queue.shift()!;
      if (included.has(currentId)) continue;
      included.add(currentId);
      const currentNode = nodeMap.get(currentId);
      if (!currentNode) continue;
      for (const prereqId of currentNode.prerequisites) {
        if (!included.has(prereqId)) {
          queue.push(prereqId);
        }
      }
    }

    return nodes.filter((n) => included.has(n.id));
  }, [viewMode, hasActiveDiagnostic, nodes, activeSeedIds, nodeMap]);

  const visibleNodeIds = useMemo(
    () => new Set(visibleNodes.map((n) => n.id)),
    [visibleNodes]
  );

  // Direct neighbor lookup for hover spotlight.
  const hoveredNeighbors = useMemo(() => {
    if (!hoveredNodeId) return null;
    const neighbors = new Set<string>([hoveredNodeId]);
    const hoveredNode = nodeMap.get(hoveredNodeId);
    if (hoveredNode) {
      for (const p of hoveredNode.prerequisites) {
        neighbors.add(p);
      }
    }
    for (const n of visibleNodes) {
      if (n.prerequisites.includes(hoveredNodeId)) {
        neighbors.add(n.id);
      }
    }
    return neighbors;
  }, [hoveredNodeId, nodeMap, visibleNodes]);

  const layoutPositions = useMemo(() => {
    const edgesForLayout: Array<{ source: string; target: string }> = [];
    for (const n of visibleNodes) {
      for (const prereqId of n.prerequisites) {
        if (visibleNodeIds.has(prereqId)) {
          edgesForLayout.push({ source: n.id, target: prereqId });
        }
      }
    }
    return computeDagreLayout(visibleNodes, edgesForLayout);
  }, [visibleNodes, visibleNodeIds]);

  const computedNodes = useMemo<Node<KnowledgeNodeCardData>[]>(() => {
    return visibleNodes.map((n) => {
      const state = nodeStates[n.id] ?? "unknown";
      const pos = layoutPositions.get(n.id) ?? { x: 0, y: 0 };
      const isDimmed = hoveredNeighbors ? !hoveredNeighbors.has(n.id) : false;
      const isNeighborHighlight = Boolean(
        hoveredNeighbors && hoveredNeighbors.has(n.id) && n.id !== hoveredNodeId
      );

      return {
        id: n.id,
        type: "knowledge",
        position: pos,
        data: {
          label: n.title,
          gradeLevel: n.gradeLevel,
          layer: n.layer,
          state,
          isRootGap: rootGapNodeId === n.id && state === "gap",
          isSelected: selectedNodeId === n.id,
          isDimmed,
          isNeighborHighlight,
        },
      };
    });
  }, [
    visibleNodes,
    nodeStates,
    layoutPositions,
    hoveredNeighbors,
    hoveredNodeId,
    rootGapNodeId,
    selectedNodeId,
  ]);

  const computedEdges = useMemo<Edge[]>(() => {
    const pathPairs = new Set<string>();
    for (let i = 0; i < symptomToRootPath.length - 1; i++) {
      pathPairs.add(`${symptomToRootPath[i]}->${symptomToRootPath[i + 1]}`);
    }

    const edges: Edge[] = [];
    for (const node of visibleNodes) {
      for (const prereqId of node.prerequisites) {
        if (!visibleNodeIds.has(prereqId)) continue;

        const isSymptomPath = pathPairs.has(`${node.id}->${prereqId}`);
        const isHoverEdge = Boolean(
          hoveredNodeId && (node.id === hoveredNodeId || prereqId === hoveredNodeId)
        );
        const isDimmed = Boolean(hoveredNodeId && !isHoverEdge && !isSymptomPath);

        const strokeColor = isSymptomPath
          ? "#EF4444"
          : isHoverEdge
            ? "var(--accent-primary)"
            : "#64748B";

        edges.push({
          id: `${node.id}-${prereqId}`,
          source: node.id,
          target: prereqId,
          type: "default",
          animated: isSymptomPath || isHoverEdge,
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: strokeColor,
          },
          style: {
            stroke: strokeColor,
            strokeWidth: isSymptomPath ? 2.5 : isHoverEdge ? 2 : 1.25,
            opacity: isDimmed
              ? 0.08
              : isSymptomPath || isHoverEdge
                ? 1
                : 0.25,
          },
        });
      }
    }
    return edges;
  }, [visibleNodes, visibleNodeIds, symptomToRootPath, hoveredNodeId]);

  const [flowNodes, setFlowNodes, onNodesChange] =
    useNodesState<Node<KnowledgeNodeCardData>>(computedNodes);
  const [flowEdges, setFlowEdges, onEdgesChange] =
    useEdgesState<Edge>(computedEdges);

  useEffect(() => {
    setFlowNodes(computedNodes);
  }, [computedNodes, setFlowNodes]);

  useEffect(() => {
    setFlowEdges(computedEdges);
  }, [computedEdges, setFlowEdges]);

  const triggerFitView = useCallback(() => {
    window.requestAnimationFrame(() => {
      fitView({ padding: 0.22, duration: 350 });
    });
  }, [fitView]);

  // Auto fitView on mount, viewMode toggle, fullscreen toggle, and new path.
  useEffect(() => {
    triggerFitView();
  }, [viewMode, isFullscreen, symptomToRootPath, visibleNodes.length, triggerFitView]);

  // Escape key closes fullscreen mode.
  useEffect(() => {
    if (!isFullscreen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsFullscreen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFullscreen]);

  const handleFocusActivePath = () => {
    const activeIds =
      symptomToRootPath.length > 0
        ? symptomToRootPath.filter((id) => visibleNodeIds.has(id))
        : Array.from(activeSeedIds).filter((id) => visibleNodeIds.has(id));

    if (activeIds.length === 0) {
      fitView({ padding: 0.22, duration: 350 });
      return;
    }

    fitView({
      nodes: activeIds.map((id) => ({ id })),
      padding: 0.3,
      duration: 400,
    });
  };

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

  return (
    <div
      className={
        isFullscreen
          ? "fixed inset-4 z-50 flex flex-col overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl"
          : "flex min-h-[680px] flex-col overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] lg:h-[calc(100vh-140px)]"
      }
    >
      {/* Toolbar Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-4 py-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Understanding Map
            </h2>
            <span className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
              {visibleNodes.length} / {nodes.length} nodes
            </span>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2.5 font-mono text-[10px] uppercase tracking-wider">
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
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Segmented View Mode Toggle */}
          <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("active")}
              className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                viewMode === "active"
                  ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              Active Path
            </button>
            <button
              type="button"
              onClick={() => setViewMode("all")}
              className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                viewMode === "all"
                  ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              All 41 Nodes
            </button>
          </div>

          <button
            type="button"
            onClick={() => fitView({ padding: 0.22, duration: 350 })}
            className="inline-flex items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
          >
            <ScanSearch className="h-3.5 w-3.5" />
            <span>Fit View</span>
          </button>

          <button
            type="button"
            onClick={handleFocusActivePath}
            className="inline-flex items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)]"
          >
            <Crosshair className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            <span>Focus Path</span>
          </button>

          <button
            type="button"
            onClick={() => setIsFullscreen((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)]"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                <span>Collapse</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                <span>Expand Fullscreen</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Interactive React Flow Canvas */}
      <div className="relative flex-1 bg-[var(--bg-canvas)]">
        <ReactFlow
          nodes={flowNodes}
          edges={flowEdges}
          nodeTypes={NODE_TYPES}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={(_, node) => onSelectNode(node.id)}
          onNodeMouseEnter={(_, node) => setHoveredNodeId(node.id)}
          onNodeMouseLeave={() => setHoveredNodeId(null)}
          panOnDrag
          zoomOnScroll
          zoomOnPinch
          nodesDraggable
          style={{ background: "var(--bg-canvas)" }}
          fitView
          fitViewOptions={{ padding: 0.22 }}
          minZoom={0.25}
          maxZoom={1.8}
          proOptions={{ hideAttribution: true }}
        >
          <Background gap={22} size={1} color="var(--border-hairline)" />
          <Controls
            showInteractive={false}
            className="!border-[var(--border-hairline)] !bg-[var(--bg-surface)] !text-[var(--text-primary)]"
          />
        </ReactFlow>

        {/* Floating Node Inspector Overlay */}
        {selectedNode ? (
          <div className="absolute bottom-4 right-4 z-20 w-[340px] max-w-[calc(100%-2rem)] rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)]/95 p-4 shadow-2xl backdrop-blur-md">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent-primary)]">
                    Layer {selectedNode.layer} • {selectedNode.gradeLevel}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                    {nodeStates[selectedNode.id] ?? "unexplored"}
                  </span>
                </div>
                <h3 className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                  {selectedNode.title}
                </h3>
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

            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
              {selectedNode.description}
            </p>

            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                Prerequisites:
              </span>
              {selectedNode.prerequisites.length === 0 ? (
                <span className="text-[11px] text-[var(--text-muted)]">
                  Foundational root
                </span>
              ) : (
                selectedNode.prerequisites.map((prereqId) => {
                  const prereqNode = nodeMap.get(prereqId);
                  return (
                    <button
                      key={prereqId}
                      type="button"
                      onClick={() => onSelectNode(prereqId)}
                      className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                    >
                      {prereqNode?.title ?? prereqId}
                    </button>
                  );
                })
              )}
            </div>

            {selectedMisconceptions.length > 0 ? (
              <div className="mt-2 space-y-1 border-t border-[var(--border-hairline)] pt-2">
                {selectedMisconceptions.slice(0, 2).map((m) => (
                  <p key={m.id} className="text-[11px] text-[var(--text-muted)]">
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
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-2.5 py-1.5 text-xs font-semibold text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-secondary)]"
              >
                <Play className="h-3 w-3" />
                <span>Run Quick Probe</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenRemediation(selectedNode.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)]"
              >
                <BookOpen className="h-3 w-3 text-[var(--accent-primary)]" />
                <span>Remediation</span>
              </button>
            </div>
          </div>
        ) : null}
      </div>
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
