import { KnowledgeNode, Misconception } from "@/types/graph";

export interface GraphValidationResult {
  valid: boolean;
  errors: string[];
  topologicalOrder: string[];
}

/**
 * Validates that the knowledge graph is a well-formed DAG with valid
 * prerequisite references and valid misconception references.
 */
export function validateKnowledgeGraph(
  nodes: KnowledgeNode[],
  misconceptions: Misconception[]
): GraphValidationResult {
  const errors: string[] = [];
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const misconceptionIds = new Set(misconceptions.map((m) => m.id));

  for (const node of nodes) {
    for (const prereqId of node.prerequisites) {
      if (!nodeMap.has(prereqId)) {
        errors.push(
          `Node "${node.id}" references unknown prerequisite "${prereqId}".`
        );
      }
      if (prereqId === node.id) {
        errors.push(`Node "${node.id}" cannot list itself as a prerequisite.`);
      }
    }

    for (const misconceptionId of node.misconceptions) {
      if (!misconceptionIds.has(misconceptionId)) {
        errors.push(
          `Node "${node.id}" references unknown misconception "${misconceptionId}".`
        );
      }
    }
  }

  // Kahn's algorithm for cycle detection & topological ordering (prerequisites first).
  const inDegree = new Map<string, number>();
  const dependents = new Map<string, string[]>();

  for (const node of nodes) {
    inDegree.set(node.id, 0);
    dependents.set(node.id, []);
  }

  for (const node of nodes) {
    for (const prereqId of node.prerequisites) {
      if (!nodeMap.has(prereqId)) continue;
      inDegree.set(node.id, (inDegree.get(node.id) ?? 0) + 1);
      dependents.get(prereqId)?.push(node.id);
    }
  }

  const queue: string[] = [];
  for (const [id, deg] of inDegree.entries()) {
    if (deg === 0) queue.push(id);
  }

  const topologicalOrder: string[] = [];
  while (queue.length > 0) {
    const current = queue.shift()!;
    topologicalOrder.push(current);

    for (const dep of dependents.get(current) ?? []) {
      const nextDeg = (inDegree.get(dep) ?? 1) - 1;
      inDegree.set(dep, nextDeg);
      if (nextDeg === 0) {
        queue.push(dep);
      }
    }
  }

  if (topologicalOrder.length !== nodes.length) {
    errors.push("Knowledge graph contains a prerequisite cycle (not a DAG).");
  }

  return {
    valid: errors.length === 0,
    errors,
    topologicalOrder,
  };
}
