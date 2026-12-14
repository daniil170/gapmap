/**
 * Pure expression normalization utilities for plain-text algebra input.
 * Prevents keyboard syntax ambiguity (e.g. unicode minus, superscripts, spacing)
 * from being misclassified as conceptual math errors.
 */

export function normalizeMathExpression(raw: string): string {
  return raw
    .trim()
    .replace(/[\u2212\u2013\u2014]/g, "-")
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/\+-|-\+/g, "±")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/√\s*\(/g, "sqrt(")
    .replace(/√\s*([a-zA-Z0-9]+)/g, "sqrt($1)")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Normalizes a student's short answer for deterministic equivalence checking
 * against expected micro-probe and practice answers.
 */
export function normalizeAnswerForComparison(raw: string): string {
  return normalizeMathExpression(raw)
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/^\+/, "");
}
