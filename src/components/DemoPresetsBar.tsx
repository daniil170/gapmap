"use client";

import { DemoPreset } from "@/types/graph";

interface DemoPresetsBarProps {
  presets: DemoPreset[];
  activePresetId?: string | null;
  onSelectPreset: (preset: DemoPreset) => void;
}

export function DemoPresetsBar({
  presets,
  activePresetId = null,
  onSelectPreset,
}: DemoPresetsBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
        Demo Cases:
      </span>
      {presets.map((preset) => {
        const isActive = preset.id === activePresetId;
        return (
          <button
            key={preset.id}
            type="button"
            onClick={() => onSelectPreset(preset)}
            title={preset.subtitle}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              isActive
                ? "border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]"
                : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-elevated)]"
            }`}
          >
            {preset.label}
          </button>
        );
      })}
    </div>
  );
}
