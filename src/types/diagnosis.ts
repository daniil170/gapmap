import { z } from "zod";

/**
 * A candidate node suspected by the AI step analyzer, paired with a confidence score.
 */
export const SuspectedNodeSchema = z.object({
  node_id: z.string().min(1),
  confidence: z.number().min(0).max(1),
  rationale: z.string().optional(),
});

export type SuspectedNode = z.infer<typeof SuspectedNodeSchema>;

/**
 * Strict schema for the structured JSON returned by Gemini during step analysis.
 */
export const DiagnosisResultSchema = z.object({
  has_error: z.boolean(),
  first_error_step: z.number().int().min(1).nullable(),
  misconception_id: z.string().nullable(),
  suspected_nodes: z.array(SuspectedNodeSchema),
  evidence_quote: z.string().nullable(),
  summary: z.string().min(1),
});

export type DiagnosisResult = z.infer<typeof DiagnosisResultSchema>;

/**
 * Request payload for POST /api/diagnose.
 */
export const DiagnoseRequestSchema = z.object({
  problem: z.string().trim().min(1, "Problem statement is required."),
  steps: z
    .array(z.string().trim().min(1, "Solution steps cannot be empty."))
    .min(1, "At least one solution step is required."),
});

export type DiagnoseRequest = z.infer<typeof DiagnoseRequestSchema>;

/**
 * Result of verifying that the AI-cited evidence quote exists in student input.
 */
export interface QuoteVerificationResult {
  verified: boolean;
  matchedStepIndex: number | null;
  normalizedQuote: string | null;
}

/**
 * Response payload returned by POST /api/diagnose.
 */
export interface DiagnoseApiResponse {
  diagnosis: DiagnosisResult;
  quoteVerification: QuoteVerificationResult;
  mode: "gemini" | "fallback";
}
