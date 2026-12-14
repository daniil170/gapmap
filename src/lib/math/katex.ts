import { normalizeMathExpression } from "./normalize";

/**
 * Converts a normalized plain-text algebra expression into a KaTeX-compatible
 * LaTeX string for live preview rendering.
 */
export function toKatexDisplayString(raw: string): string {
  const expr = normalizeMathExpression(raw);
  if (!expr) return "";

  return expr
    .replace(/±/g, "\\pm ")
    .replace(/sqrt\(([^)]+)\)/g, "\\sqrt{$1}")
    .replace(/\*/g, "\\cdot ")
    .replace(/(\d+|[a-zA-Z])\^(\d+)/g, "$1^{$2}")
    .replace(/\(([^()]+)\)\s*\/\s*\(([^()]+)\)/g, "\\frac{$1}{$2}")
    .replace(/(-?\d+|[a-zA-Z])\s*\/\s*(-?\d+|[a-zA-Z])/g, "\\frac{$1}{$2}");
}
