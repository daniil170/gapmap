import { normalizeAnswerForComparison } from "@/lib/math/normalize";
import { DiagnosisResult } from "@/types/diagnosis";
import { KnowledgeNode, MicroProbe, NodeState } from "@/types/graph";
import { DiagnosticSession, ProbeAnswerRecord } from "@/types/session";

export const DEFAULT_MAX_PROBES = 5;

/**
 * Deterministic check for whether a student's probe answer matches expected solutions.
 */
export function evaluateProbeResponse(
  probe: MicroProbe,
  studentAnswer: string
): boolean {
  const normalizedStudent = normalizeAnswerForComparison(studentAnswer);
  if (!normalizedStudent) return false;

  const candidates = [probe.expectedAnswer, ...probe.acceptableAnswers];
  return candidates.some(
    (candidate) => normalizeAnswerForComparison(candidate) === normalizedStudent
  );
}

/**
 * Returns true if the node is a confirmed gap whose immediate prerequisites
 * are all mastered (or it has no prerequisites).
 */
export function isConfirmedRootGap(
  nodeId: string,
  nodeStates: Record<string, NodeState>,
  nodeMap: Map<string, KnowledgeNode>
): boolean {
  if (nodeStates[nodeId] !== "gap") return false;
  const node = nodeMap.get(nodeId);
  if (!node) return false;

  return node.prerequisites.every(
    (prereqId) => nodeStates[prereqId] === "mastered"
  );
}

/**
 * Finds the shortest path from the initial suspected symptom node down to
 * the confirmed root gap node along prerequisite edges.
 */
export function computeSymptomToRootPath(
  symptomNodeIds: string[],
  rootNodeId: string,
  nodeMap: Map<string, KnowledgeNode>
): string[] {
  for (const startId of symptomNodeIds) {
    const visited = new Set<string>();
    const queue: string[][] = [[startId]];

    while (queue.length > 0) {
      const path = queue.shift()!;
      const current = path[path.length - 1];
      if (current === rootNodeId) return path;

      if (visited.has(current)) continue;
      visited.add(current);

      const node = nodeMap.get(current);
      if (!node) continue;

      for (const prereqId of node.prerequisites) {
        if (!visited.has(prereqId)) {
          queue.push([...path, prereqId]);
        }
      }
    }
  }

  return [rootNodeId];
}

/**
 * Initializes a deterministic diagnostic session from AI step-analysis results.
 */
export function initializeDiagnosticSession(params: {
  sessionId: string;
  problem: string;
  steps: string[];
  diagnosis: DiagnosisResult;
  nodes: KnowledgeNode[];
  maxProbes?: number;
}): DiagnosticSession {
  const {
    sessionId,
    problem,
    steps,
    diagnosis,
    nodes,
    maxProbes = DEFAULT_MAX_PROBES,
  } = params;

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const nodeStates: Record<string, NodeState> = {};
  for (const node of nodes) {
    nodeStates[node.id] = "unknown";
  }

  if (!diagnosis.has_error || diagnosis.suspected_nodes.length === 0) {
    return {
      id: sessionId,
      problem,
      steps,
      phase: "no_error",
      diagnosis,
      nodeStates,
      suspectedQueue: [],
      visitedNodes: [],
      activeNodeId: null,
      activeProbeId: null,
      probeHistory: [],
      probesAsked: 0,
      maxProbes,
      rootGapNodeId: null,
      symptomToRootPath: [],
      remediationCompletedIds: [],
      updatedAt: Date.now(),
    };
  }

  const sortedSuspects = [...diagnosis.suspected_nodes]
    .filter((s) => nodeMap.has(s.node_id))
    .sort((a, b) => b.confidence - a.confidence)
    .map((s) => s.node_id);

  for (const suspectId of sortedSuspects) {
    nodeStates[suspectId] = "suspected";
  }

  const firstNodeId = sortedSuspects[0] ?? null;
  const firstProbe = firstNodeId
    ? (nodeMap.get(firstNodeId)?.probes[0] ?? null)
    : null;

  return {
    id: sessionId,
    problem,
    steps,
    phase: firstNodeId && firstProbe ? "probing" : "completed",
    diagnosis,
    nodeStates,
    suspectedQueue: sortedSuspects.slice(1),
    visitedNodes: [],
    activeNodeId: firstNodeId,
    activeProbeId: firstProbe?.id ?? null,
    probeHistory: [],
    probesAsked: 0,
    maxProbes,
    rootGapNodeId: null,
    symptomToRootPath: [],
    remediationCompletedIds: [],
    updatedAt: Date.now(),
  };
}

/**
 * Advances the deterministic traversal state machine after a student answers
 * the active micro-probe. Uses a visited-state cache to prevent redundant
 * probing in diamond-shaped prerequisite graphs.
 */
export function submitProbeAnswer(params: {
  session: DiagnosticSession;
  studentAnswer: string;
  nodes: KnowledgeNode[];
}): DiagnosticSession {
  const { session, studentAnswer, nodes } = params;
  if (
    session.phase !== "probing" ||
    !session.activeNodeId ||
    !session.activeProbeId
  ) {
    return session;
  }

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const activeNode = nodeMap.get(session.activeNodeId);
  const activeProbe = activeNode?.probes.find(
    (p) => p.id === session.activeProbeId
  );

  if (!activeNode || !activeProbe) {
    return session;
  }

  const isCorrect = evaluateProbeResponse(activeProbe, studentAnswer);
  const nextStates: Record<string, NodeState> = {
    ...session.nodeStates,
    [activeNode.id]: isCorrect ? "mastered" : "gap",
  };

  const visitedSet = new Set(session.visitedNodes);
  visitedSet.add(activeNode.id);

  const nextHistory: ProbeAnswerRecord[] = [
    ...session.probeHistory,
    {
      probeId: activeProbe.id,
      nodeId: activeNode.id,
      prompt: activeProbe.prompt,
      studentAnswer,
      isCorrect,
      timestamp: Date.now(),
    },
  ];

  const probesAsked = session.probesAsked + 1;
  const nextQueue = [...session.suspectedQueue];

  // On incorrect answer, enqueue unvisited prerequisites to descend downward.
  if (!isCorrect) {
    for (const prereqId of activeNode.prerequisites) {
      if (
        !visitedSet.has(prereqId) &&
        !nextQueue.includes(prereqId) &&
        nextStates[prereqId] !== "mastered"
      ) {
        if (nextStates[prereqId] === "unknown") {
          nextStates[prereqId] = "suspected";
        }
        nextQueue.unshift(prereqId);
      }
    }
  }

  const symptomIds =
    session.diagnosis?.suspected_nodes.map((s) => s.node_id) ?? [];

  // Check if any confirmed gap now satisfies the root-gap stopping criterion.
  const confirmedRootId = Object.keys(nextStates).find((id) =>
    isConfirmedRootGap(id, nextStates, nodeMap)
  );

  if (confirmedRootId) {
    return {
      ...session,
      phase: "root_found",
      nodeStates: nextStates,
      suspectedQueue: nextQueue,
      visitedNodes: Array.from(visitedSet),
      activeNodeId: null,
      activeProbeId: null,
      probeHistory: nextHistory,
      probesAsked,
      rootGapNodeId: confirmedRootId,
      symptomToRootPath: computeSymptomToRootPath(
        symptomIds,
        confirmedRootId,
        nodeMap
      ),
      updatedAt: Date.now(),
    };
  }

  // Pick next unvisited node that has at least one probe.
  let nextNodeId: string | null = null;
  let nextProbeId: string | null = null;

  if (probesAsked < session.maxProbes) {
    while (nextQueue.length > 0) {
      const candidateId = nextQueue.shift()!;
      if (visitedSet.has(candidateId)) continue;
      const candidateNode = nodeMap.get(candidateId);
      if (candidateNode && candidateNode.probes.length > 0) {
        nextNodeId = candidateId;
        nextProbeId = candidateNode.probes[0].id;
        if (nextStates[candidateId] === "unknown") {
          nextStates[candidateId] = "suspected";
        }
        break;
      }
    }
  }

  if (nextNodeId && nextProbeId) {
    return {
      ...session,
      phase: "probing",
      nodeStates: nextStates,
      suspectedQueue: nextQueue,
      visitedNodes: Array.from(visitedSet),
      activeNodeId: nextNodeId,
      activeProbeId: nextProbeId,
      probeHistory: nextHistory,
      probesAsked,
      updatedAt: Date.now(),
    };
  }

  // Fallback if probe cap reached or queue exhausted: pick deepest confirmed gap.
  const gapIds = Object.entries(nextStates)
    .filter(([, state]) => state === "gap")
    .map(([id]) => id);
  const fallbackRootId = gapIds[gapIds.length - 1] ?? null;

  return {
    ...session,
    phase: fallbackRootId ? "root_found" : "completed",
    nodeStates: nextStates,
    suspectedQueue: [],
    visitedNodes: Array.from(visitedSet),
    activeNodeId: null,
    activeProbeId: null,
    probeHistory: nextHistory,
    probesAsked,
    rootGapNodeId: fallbackRootId,
    symptomToRootPath: fallbackRootId
      ? computeSymptomToRootPath(symptomIds, fallbackRootId, nodeMap)
      : [],
    updatedAt: Date.now(),
  };
}
