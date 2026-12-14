"use client";

import { DemoPreset } from "@/types/graph";

interface DemoPresetsBarProps {
  presets: DemoPreset[];
  onSelectPreset: (preset: DemoPreset) => void;
}

export function DemoPresetsBar({
  presets,
  onSelectPreset,
}: DemoPresetsBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
        Demo Cases:
      </span>
      {presets.map((preset) => (
        <button
          key={preset.id}
          type="button"
          onClick={() => onSelectPreset(preset)}
          className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-elevated)]"
        >
          {preset.label}
        </button>
      ))}
    </div>
  );
}
