import { normalizeMathExpression } from "@/lib/math/normalize";
import { QuoteVerificationResult } from "@/types/diagnosis";

/**
 * Verifies that the AI-cited `evidence_quote` actually appears in the
 * student's submitted steps, preventing hallucinated evidence.
 */
export function verifyEvidenceQuote(
  evidenceQuote: string | null,
  steps: string[]
): QuoteVerificationResult {
  if (!evidenceQuote || !evidenceQuote.trim()) {
    return {
      verified: false,
      matchedStepIndex: null,
      normalizedQuote: null,
    };
  }

  const trimmedQuote = evidenceQuote.trim();
  const normalizedQuote = normalizeMathExpression(trimmedQuote);

  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    if (step.includes(trimmedQuote)) {
      return {
        verified: true,
        matchedStepIndex: i + 1,
        normalizedQuote,
      };
    }

    const normalizedStep = normalizeMathExpression(step);
    if (normalizedStep.includes(normalizedQuote)) {
      return {
        verified: true,
        matchedStepIndex: i + 1,
        normalizedQuote,
      };
    }
  }

  return {
    verified: false,
    matchedStepIndex: null,
    normalizedQuote,
  };
}
