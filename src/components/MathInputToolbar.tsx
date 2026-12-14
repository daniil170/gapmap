"use client";

import { MathExpression } from "./MathExpression";

interface MathInputToolbarProps {
  value: string;
  onChange: (nextValue: string) => void;
  placeholder?: string;
}

const SYMBOL_BUTTONS = [
  { label: "x^2", insert: "^2" },
  { label: "sqrt", insert: "sqrt()" },
  { label: "a/b", insert: "()/()" },
  { label: "±", insert: "±" },
];

export function MathInputToolbar({
  value,
  onChange,
  placeholder = "Enter a solution step...",
}: MathInputToolbarProps) {
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5">
        {SYMBOL_BUTTONS.map((btn) => (
          <button
            key={btn.label}
            type="button"
            onClick={() => onChange(`${value}${btn.insert}`)}
            className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface-elevated)] px-2.5 py-1 font-mono text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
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
        className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
      />
      {value.trim() ? (
        <div className="flex items-center gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs text-[var(--text-muted)]">
          <span className="font-mono text-[10px] uppercase tracking-wider">
            KaTeX:
          </span>
          <MathExpression
            expression={value}
            className="text-sm text-[var(--text-primary)]"
          />
        </div>
      ) : null}
    </div>
  );
}
