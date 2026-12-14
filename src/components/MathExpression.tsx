"use client";

import katex from "katex";
import "katex/dist/katex.min.css";
import { useMemo } from "react";
import { toKatexDisplayString } from "@/lib/math/katex";

interface MathExpressionProps {
  expression: string;
  className?: string;
}

export function MathExpression({
  expression,
  className = "",
}: MathExpressionProps) {
  const html = useMemo(() => {
    const latex = toKatexDisplayString(expression);
    if (!latex) return "";
    try {
      return katex.renderToString(latex, {
        throwOnError: false,
        displayMode: false,
      });
    } catch {
      return "";
    }
  }, [expression]);

  if (!html) {
    return <span className={className}>{expression}</span>;
  }

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
