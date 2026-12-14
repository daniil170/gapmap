import Anthropic from "@anthropic-ai/sdk";
import {
  getAllowedMisconceptionIds,
  getAllowedNodeIds,
  loadKnowledgeGraph,
  loadMisconceptions,
} from "@/lib/graph/loader";
import {
  DiagnoseApiResponse,
  DiagnosisResult,
  DiagnosisResultSchema,
} from "@/types/diagnosis";
import {
  buildDiagnosisSystemPrompt,
  buildDiagnosisUserPrompt,
} from "./prompts";
import { verifyEvidenceQuote } from "./quote-verifier";

const CLAUDE_MODEL = "claude-sonnet-4-5";
const MAX_ATTEMPTS = 3;

function extractJsonPayload(rawText: string): unknown {
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();

  return JSON.parse(cleaned);
}

function sanitizeDiagnosisIds(
  parsed: DiagnosisResult,
  allowedNodeIds: Set<string>,
  allowedMisconceptionIds: Set<string>
): DiagnosisResult {
  const filteredSuspects = parsed.suspected_nodes.filter((s) =>
    allowedNodeIds.has(s.node_id)
  );

  const validMisconception =
    parsed.misconception_id &&
    allowedMisconceptionIds.has(parsed.misconception_id)
      ? parsed.misconception_id
      : null;

  return {
    ...parsed,
    misconception_id: validMisconception,
    suspected_nodes: filteredSuspects,
  };
}

/**
 * Calls Claude (`claude-sonnet-4-5`) to perform structured step analysis with
 * strict Zod schema validation, automatic retry on malformed output, and
 * verbatim quote verification against student input.
 */
export async function analyzeStudentSteps(params: {
  problem: string;
  steps: string[];
  apiKey?: string;
}): Promise<DiagnoseApiResponse> {
  const apiKey = params.apiKey ?? process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY is not configured.");
  }

  const nodes = loadKnowledgeGraph();
  const misconceptions = loadMisconceptions();
  const allowedNodeIds = new Set(getAllowedNodeIds());
  const allowedMisconceptionIds = new Set(getAllowedMisconceptionIds());

  const client = new Anthropic({ apiKey });
  const systemPrompt = buildDiagnosisSystemPrompt(nodes, misconceptions);
  const userPrompt = buildDiagnosisUserPrompt(params.problem, params.steps);

  let lastError: unknown = null;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const message = await client.messages.create({
        model: CLAUDE_MODEL,
        max_tokens: 1024,
        system: systemPrompt,
        messages: [
          {
            role: "user",
            content:
              attempt === 1
                ? userPrompt
                : `${userPrompt}\n\nPrevious response failed schema validation. Return ONLY valid JSON matching the exact schema.`,
          },
        ],
      });

      const textBlock = message.content.find((block) => block.type === "text");
      if (!textBlock || textBlock.type !== "text") {
        throw new Error("Claude returned no text content.");
      }

      const rawJson = extractJsonPayload(textBlock.text);
      const validated = DiagnosisResultSchema.parse(rawJson);
      const sanitized = sanitizeDiagnosisIds(
        validated,
        allowedNodeIds,
        allowedMisconceptionIds
      );
      const quoteVerification = verifyEvidenceQuote(
        sanitized.evidence_quote,
        params.steps
      );

      return {
        diagnosis: sanitized,
        quoteVerification,
      };
    } catch (error) {
      lastError = error;
    }
  }

  throw new Error(
    `Failed to obtain schema-valid diagnosis after ${MAX_ATTEMPTS} attempts: ${
      lastError instanceof Error ? lastError.message : "Unknown error"
    }`
  );
}
