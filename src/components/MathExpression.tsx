"use client";

import katex from "katex";
import "katex/dist/katex.min.css";
import { useMemo } from "react";
import { toKatexDisplayString } from "@/lib/math/katex";

interface MathExpressionProps {
  expression: string;
  className?: string;
}

/**
 * Returns true if the input is plain English prose (e.g. "No real solutions")
 * rather than a mathematical expression, preventing KaTeX from squishing words
 * into italic math variables without spaces.
 */
export function isPlainEnglishProse(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  const hasMathOperators = /[=^/+*\\±√<>]/.test(trimmed);
  if (hasMathOperators) return false;
  const hasDigits = /\d/.test(trimmed);
  const words = trimmed.replace(/\bsqrt\b/gi, "").match(/[a-zA-Z]{3,}/g);
  return Boolean(words && words.length >= 1 && trimmed.includes(" ") && !hasDigits);
}

export function MathExpression({
  expression,
  className = "",
}: MathExpressionProps) {
  const isProse = useMemo(() => isPlainEnglishProse(expression), [expression]);

  const html = useMemo(() => {
    if (isProse) return "";
    const stripped = expression.replace(/^\$\$?|\$\$?$/g, "").trim();
    const latex = toKatexDisplayString(stripped);
    if (!latex) return "";
    try {
      return katex.renderToString(latex, {
        throwOnError: false,
        displayMode: false,
      });
    } catch {
      return "";
    }
  }, [expression, isProse]);

  if (isProse || !html) {
    return <span className={className}>{expression}</span>;
  }

  return (
    <span
      className={`inline-block max-w-full overflow-x-auto align-middle ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/**
 * Renders prose that may contain `$...$` inline math or trailing math after `:`
 * cleanly without exposing raw `$` delimiters or squishing plain English words.
 */
export function MathText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const segments = useMemo(() => {
    if (text.includes("$")) {
      return text.split(/(\$[^$]+\$)/g).filter(Boolean);
    }
    const colonIdx = text.indexOf(":");
    if (colonIdx > 0 && colonIdx < 28) {
      const trailing = text.slice(colonIdx + 1).trim();
      if (
        /[=^()0-9]/.test(trailing) &&
        !/\b(or|and|is|are|the|when|for|with|which|what|smaller|larger)\b/i.test(
          trailing
        )
      ) {
        return [text.slice(0, colonIdx + 1) + " ", `$${trailing}$`];
      }
    }
    return [text];
  }, [text]);

  return (
    <span className={className}>
      {segments.map((seg, idx) =>
        seg.startsWith("$") && seg.endsWith("$") ? (
          <MathExpression key={idx} expression={seg} />
        ) : (
          <span key={idx}>{seg}</span>
        )
      )}
    </span>
  );
}
