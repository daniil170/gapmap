"use client";

import { useMemo } from "react";
import { toKatexDisplayString } from "@/lib/math/katex";

interface MathInputToolbarProps {
  value: string;
  onChange: (nextValue: string) => void;
  placeholder?: string;
}

const SYMBOL_BUTTONS = [
  { label: "x²", insert: "^2" },
  { label: "√", insert: "sqrt()" },
  { label: "a/b", insert: "()/()" },
  { label: "±", insert: "±" },
];

export function MathInputToolbar({
  value,
  onChange,
  placeholder = "Enter a solution step...",
}: MathInputToolbarProps) {
  const katexPreview = useMemo(() => toKatexDisplayString(value), [value]);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5">
        {SYMBOL_BUTTONS.map((btn) => (
          <button
            key={btn.label}
            type="button"
            onClick={() => onChange(`${value}${btn.insert}`)}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            {btn.label}
          </button>
        ))}
      </div>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none"
      />
      {katexPreview ? (
        <div className="rounded-md bg-slate-50 px-3 py-1.5 font-mono text-xs text-slate-600">
          Preview: {katexPreview}
        </div>
      ) : null}
    </div>
  );
}
