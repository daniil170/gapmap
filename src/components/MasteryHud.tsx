"use client";

import { Award, CheckCircle2, Flame, ShieldAlert } from "lucide-react";
import { useProgress } from "./ProgressProvider";

interface MasteryHudProps {
  totalNodes: number;
}

export function MasteryHud({ totalNodes }: MasteryHudProps) {
  const { progress } = useProgress();
  const masteryPct =
    totalNodes > 0
      ? Math.min(
          100,
          Math.round((progress.masteredNodeIds.length / totalNodes) * 100)
        )
      : 0;

  return (
    <div
      aria-label="Mastery progression heads-up display"
      className="flex flex-wrap items-center gap-2 sm:gap-3"
    >
      <div className="flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5">
        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
        <div className="flex items-baseline gap-1.5">
          <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
            {masteryPct}%
          </span>
          <span className="hidden text-[11px] text-[var(--text-muted)] sm:inline">
            Mastery
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5">
        <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
        <div className="flex items-baseline gap-1.5">
          <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
            {progress.resolvedGapIds.length}
          </span>
          <span className="hidden text-[11px] text-[var(--text-muted)] sm:inline">
            Gaps Resolved
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5">
        <Award className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
        <div className="flex items-baseline gap-1.5">
          <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
            {progress.xp}
          </span>
          <span className="text-[11px] text-[var(--text-muted)]">XP</span>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5">
        <Flame className="h-3.5 w-3.5 text-amber-400" />
        <div className="flex items-baseline gap-1.5">
          <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
            {progress.streak}d
          </span>
          <span className="hidden text-[11px] text-[var(--text-muted)] sm:inline">
            Streak
          </span>
        </div>
      </div>
    </div>
  );
}
