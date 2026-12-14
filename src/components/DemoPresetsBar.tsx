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
      <span className="text-xs font-medium text-slate-500">Demo Cases:</span>
      {presets.map((preset) => (
        <button
          key={preset.id}
          type="button"
          onClick={() => onSelectPreset(preset)}
          className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          {preset.label}
        </button>
      ))}
    </div>
  );
}
