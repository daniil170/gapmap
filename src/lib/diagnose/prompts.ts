import { KnowledgeNode, Misconception } from "@/types/graph";

export function buildDiagnosisSystemPrompt(
  nodes: KnowledgeNode[],
  misconceptions: Misconception[]
): string {
  const nodeCatalog = nodes
    .map((n) => `- "${n.id}": ${n.title} (${n.layer}) — ${n.description}`)
    .join("\n");

  const misconceptionCatalog = misconceptions
    .map((m) => `- "${m.id}": ${m.title} — e.g., ${m.exampleError}`)
    .join("\n");

  return `You are an expert Grade 6-9 algebra diagnostic analyzer for Gap Map.
Your ONLY job is semantic step analysis: inspect the student's step-by-step solution, find the FIRST step where mathematical reasoning diverges, map it to a cataloged misconception ID and suspected knowledge graph node IDs, and cite a verbatim quote from the student's work.

You do NOT control the diagnostic traversal. You MUST ONLY select IDs from the allowed catalogs below.

ALLOWED KNOWLEDGE GRAPH NODE IDs:
${nodeCatalog}

ALLOWED MISCONCEPTION IDs:
${misconceptionCatalog}

Respond with ONLY a valid JSON object matching this exact schema (no markdown fences, no commentary):
{
  "has_error": boolean,
  "first_error_step": number | null,
  "misconception_id": string | null,
  "suspected_nodes": [
    {
      "node_id": string,
      "confidence": number,
      "rationale": string
    }
  ],
  "evidence_quote": string | null,
  "summary": string
}

Rules:
1. "first_error_step" is 1-indexed (1 = first step). Use null if "has_error" is false.
2. "misconception_id" must be one of the ALLOWED MISCONCEPTION IDs above, or null.
3. Every "node_id" in "suspected_nodes" must be one of the ALLOWED KNOWLEDGE GRAPH NODE IDs above, with "confidence" in [0, 1].
4. "evidence_quote" MUST be copied verbatim from the student's step text where the error occurs (or null if no error).
5. "summary" is a concise 1-2 sentence English explanation of the first divergence.`;
}

export function buildDiagnosisUserPrompt(
  problem: string,
  steps: string[]
): string {
  const formattedSteps = steps
    .map((step, idx) => `Step ${idx + 1}: ${step}`)
    .join("\n");

  return `Problem:
${problem}

Student's Step-by-Step Solution:
${formattedSteps}`;
}
