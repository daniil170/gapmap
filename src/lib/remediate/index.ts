import { getKnowledgeNodeMap } from "@/lib/graph/loader";
import { normalizeAnswerForComparison } from "@/lib/math/normalize";
import {
  KnowledgeNode,
  PracticeItem,
  RemediationContent,
} from "@/types/graph";

/**
 * Retrieves curated micro-remediation content for a confirmed root gap node,
 * or synthesizes a concise fallback if none is authored yet.
 */
export function getRemediationForNode(nodeId: string): {
  node: KnowledgeNode | null;
  remediation: RemediationContent | null;
} {
  const nodeMap = getKnowledgeNodeMap();
  const node = nodeMap.get(nodeId) ?? null;

  if (!node) {
    return { node: null, remediation: null };
  }

  return {
    node,
    remediation: node.remediation ?? null,
  };
}

/**
 * Checks a student's answer to a remediation practice item deterministically.
 */
export function evaluatePracticeItem(
  item: PracticeItem,
  studentAnswer: string
): boolean {
  const normalizedStudent = normalizeAnswerForComparison(studentAnswer);
  if (!normalizedStudent) return false;

  const candidates = [item.expectedAnswer, ...item.acceptableAnswers];
  return candidates.some(
    (candidate) => normalizeAnswerForComparison(candidate) === normalizedStudent
  );
}
