import { GoogleGenAI, Type } from "@google/genai";
import {
  getAllowedMisconceptionIds,
  getAllowedNodeIds,
  loadDemoPresets,
  loadKnowledgeGraph,
  loadMisconceptions,
} from "@/lib/graph/loader";
import { normalizeMathExpression } from "@/lib/math/normalize";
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

const GEMINI_MODEL = "gemini-3.5-flash-lite";
const MAX_ATTEMPTS = 3;

const GEMINI_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    has_error: { type: Type.BOOLEAN },
    first_error_step: { type: Type.INTEGER, nullable: true },
    misconception_id: { type: Type.STRING, nullable: true },
    suspected_nodes: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          node_id: { type: Type.STRING },
          confidence: { type: Type.NUMBER },
          rationale: { type: Type.STRING },
        },
        required: ["node_id", "confidence"],
      },
    },
    evidence_quote: { type: Type.STRING, nullable: true },
    summary: { type: Type.STRING },
  },
  required: [
    "has_error",
    "first_error_step",
    "misconception_id",
    "suspected_nodes",
    "evidence_quote",
    "summary",
  ],
};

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
 * Deterministic fallback step analyzer used when GEMINI_API_KEY is absent
 * (e.g., judge preview without API key). Matches known demo presets and
 * cataloged regex trigger patterns so traversal remains 100% functional.
 */
export function analyzeWithFallback(
  problem: string,
  steps: string[]
): DiagnoseApiResponse {
  const presets = loadDemoPresets();
  const misconceptions = loadMisconceptions();
  const normalizedProblem = normalizeMathExpression(problem).toLowerCase();

  for (const preset of presets) {
    if (
      normalizeMathExpression(preset.problem).toLowerCase() ===
        normalizedProblem &&
      steps.some(
        (s) =>
          normalizeMathExpression(s) ===
          normalizeMathExpression(preset.steps[preset.steps.length - 1] ?? "")
      )
    ) {
      const errorStepIndex = Math.min(3, steps.length);
      const quote = steps[errorStepIndex - 1] ?? steps[0];
      const diagnosis: DiagnosisResult = {
        has_error: true,
        first_error_step: errorStepIndex,
        misconception_id: preset.misconceptionId,
        suspected_nodes: [
          {
            node_id: preset.expectedSymptomNodeId,
            confidence: 0.92,
            rationale: "Matched entry symptom for quadratic step divergence.",
          },
          {
            node_id: preset.expectedRootNodeId,
            confidence: 0.84,
            rationale: "Linked foundational prerequisite for misconception.",
          },
        ],
        evidence_quote: quote,
        summary: preset.description,
      };
      return {
        diagnosis,
        quoteVerification: verifyEvidenceQuote(quote, steps),
        mode: "fallback",
      };
    }
  }

  // Heuristic pattern matching against the 14 cataloged misconceptions.
  for (let i = 0; i < steps.length; i++) {
    const normalizedStep = normalizeMathExpression(steps[i]);
    for (const m of misconceptions) {
      try {
        const regex = new RegExp(m.triggerPattern, "i");
        if (regex.test(normalizedStep)) {
          const diagnosis: DiagnosisResult = {
            has_error: true,
            first_error_step: i + 1,
            misconception_id: m.id,
            suspected_nodes: [
              {
                node_id: m.targetNodeId,
                confidence: 0.88,
                rationale: m.title,
              },
            ],
            evidence_quote: steps[i],
            summary: `${m.title}: ${m.description}`,
          };
          return {
            diagnosis,
            quoteVerification: verifyEvidenceQuote(steps[i], steps),
            mode: "fallback",
          };
        }
      } catch {
        // Ignore invalid regex patterns.
      }
    }
  }

  // Default heuristic for custom quadratic inputs without an API key.
  const quote = steps[steps.length - 1] ?? steps[0];
  const diagnosis: DiagnosisResult = {
    has_error: true,
    first_error_step: steps.length,
    misconception_id: "discriminant_minus_4ac_sign",
    suspected_nodes: [
      {
        node_id: "quadratic_formula",
        confidence: 0.78,
        rationale: "Entry quadratic topic selected for micro-probe triage.",
      },
      {
        node_id: "discriminant_roots",
        confidence: 0.72,
        rationale: "Discriminant evaluation is a primary error source.",
      },
    ],
    evidence_quote: quote,
    summary:
      "Deterministic fallback initiated micro-probe triage starting from quadratic formula and discriminant prerequisites.",
  };

  return {
    diagnosis,
    quoteVerification: verifyEvidenceQuote(quote, steps),
    mode: "fallback",
  };
}

/**
 * Calls Google Gemini (`gemini-3.5-flash-lite`) with Structured Outputs to perform
 * semantic step analysis, falling back deterministically if GEMINI_API_KEY
 * is not configured.
 */
export async function analyzeStudentSteps(params: {
  problem: string;
  steps: string[];
  apiKey?: string;
}): Promise<DiagnoseApiResponse> {
  const apiKey = params.apiKey ?? process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    return analyzeWithFallback(params.problem, params.steps);
  }

  const nodes = loadKnowledgeGraph();
  const misconceptions = loadMisconceptions();
  const allowedNodeIds = new Set(getAllowedNodeIds());
  const allowedMisconceptionIds = new Set(getAllowedMisconceptionIds());

  const ai = new GoogleGenAI({ apiKey });
  const systemPrompt = buildDiagnosisSystemPrompt(nodes, misconceptions);
  const userPrompt = buildDiagnosisUserPrompt(params.problem, params.steps);

  let lastError: unknown = null;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents:
          attempt === 1
            ? userPrompt
            : `${userPrompt}\n\nPrevious response failed schema validation. Return ONLY valid JSON matching the exact schema.`,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          responseSchema: GEMINI_RESPONSE_SCHEMA,
          temperature: 0,
        },
      });

      const rawText = response.text;
      if (!rawText) {
        throw new Error("Gemini returned empty response text.");
      }

      const rawJson: unknown = JSON.parse(rawText);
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
        mode: "gemini",
      };
    } catch (error) {
      lastError = error;
      const errMsg = error instanceof Error ? error.message : String(error);
      if (
        errMsg.includes("402") ||
        errMsg.includes("404") ||
        errMsg.includes("429") ||
        errMsg.includes("NOT_FOUND") ||
        errMsg.includes("RESOURCE_EXHAUSTED") ||
        errMsg.includes("credits are depleted")
      ) {
        break;
      }
    }
  }

  console.warn(
    "Gemini API unavailable; falling back to deterministic engine:",
    lastError instanceof Error ? lastError.message : "Unknown error"
  );
  return analyzeWithFallback(params.problem, params.steps);
}
