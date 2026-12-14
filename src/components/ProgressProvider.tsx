"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface LearnerProgress {
  masteredNodeIds: string[];
  resolvedGapIds: string[];
  gapNodeIds: string[];
  xp: number;
  streak: number;
  lastActiveDate: string | null;
}

interface ProgressContextValue {
  progress: LearnerProgress;
  recordProbeOutcome: (nodeId: string, isCorrect: boolean) => void;
  recordRootGapResolved: (nodeId: string) => void;
  recordKnowledgeCheckBatch: (
    results: Array<{ nodeId: string; isCorrect: boolean }>
  ) => void;
  resetProgress: () => void;
}

const STORAGE_KEY = "gapmap:progress";

const DEFAULT_PROGRESS: LearnerProgress = {
  masteredNodeIds: [],
  resolvedGapIds: [],
  gapNodeIds: [],
  xp: 0,
  streak: 1,
  lastActiveDate: null,
};

const ProgressContext = createContext<ProgressContextValue>({
  progress: DEFAULT_PROGRESS,
  recordProbeOutcome: () => undefined,
  recordRootGapResolved: () => undefined,
  recordKnowledgeCheckBatch: () => undefined,
  resetProgress: () => undefined,
});

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function computeNextStreak(prev: LearnerProgress): {
  streak: number;
  lastActiveDate: string;
} {
  const today = getTodayIso();
  if (!prev.lastActiveDate) {
    return { streak: 1, lastActiveDate: today };
  }
  if (prev.lastActiveDate === today) {
    return { streak: Math.max(1, prev.streak), lastActiveDate: today };
  }
  const prevMs = new Date(prev.lastActiveDate).getTime();
  const todayMs = new Date(today).getTime();
  const diffDays = Math.round((todayMs - prevMs) / (1000 * 60 * 60 * 24));
  return {
    streak: diffDays === 1 ? prev.streak + 1 : 1,
    lastActiveDate: today,
  };
}

export function ProgressProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [progress, setProgress] = useState<LearnerProgress>(DEFAULT_PROGRESS);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<LearnerProgress>;
          setProgress({
            masteredNodeIds: Array.isArray(parsed.masteredNodeIds)
              ? parsed.masteredNodeIds
              : [],
            resolvedGapIds: Array.isArray(parsed.resolvedGapIds)
              ? parsed.resolvedGapIds
              : [],
            gapNodeIds: Array.isArray(parsed.gapNodeIds)
              ? parsed.gapNodeIds
              : [],
            xp: typeof parsed.xp === "number" ? parsed.xp : 0,
            streak: typeof parsed.streak === "number" ? parsed.streak : 1,
            lastActiveDate:
              typeof parsed.lastActiveDate === "string"
                ? parsed.lastActiveDate
                : null,
          });
        }
      } catch {
        // Ignore malformed localStorage state.
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const persist = useCallback((next: LearnerProgress) => {
    setProgress(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage may be restricted.
    }
  }, []);

  const recordProbeOutcome = useCallback(
    (nodeId: string, isCorrect: boolean) => {
      setProgress((prev) => {
        const masteredSet = new Set(prev.masteredNodeIds);
        const gapSet = new Set(prev.gapNodeIds);
        if (isCorrect) {
          masteredSet.add(nodeId);
          gapSet.delete(nodeId);
        } else {
          gapSet.add(nodeId);
          masteredSet.delete(nodeId);
        }
        const streakInfo = computeNextStreak(prev);
        const next: LearnerProgress = {
          ...prev,
          masteredNodeIds: Array.from(masteredSet),
          gapNodeIds: Array.from(gapSet),
          xp: prev.xp + (isCorrect ? 25 : 10),
          ...streakInfo,
        };
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore.
        }
        return next;
      });
    },
    []
  );

  const recordRootGapResolved = useCallback((nodeId: string) => {
    setProgress((prev) => {
      const masteredSet = new Set(prev.masteredNodeIds);
      const resolvedSet = new Set(prev.resolvedGapIds);
      const gapSet = new Set(prev.gapNodeIds);
      masteredSet.add(nodeId);
      resolvedSet.add(nodeId);
      gapSet.delete(nodeId);
      const streakInfo = computeNextStreak(prev);
      const next: LearnerProgress = {
        ...prev,
        masteredNodeIds: Array.from(masteredSet),
        resolvedGapIds: Array.from(resolvedSet),
        gapNodeIds: Array.from(gapSet),
        xp: prev.xp + 75,
        ...streakInfo,
      };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore.
      }
      return next;
    });
  }, []);

  const recordKnowledgeCheckBatch = useCallback(
    (results: Array<{ nodeId: string; isCorrect: boolean }>) => {
      setProgress((prev) => {
        const masteredSet = new Set(prev.masteredNodeIds);
        const gapSet = new Set(prev.gapNodeIds);
        let earnedXp = 0;

        for (const item of results) {
          if (item.isCorrect) {
            masteredSet.add(item.nodeId);
            gapSet.delete(item.nodeId);
            earnedXp += 30;
          } else {
            gapSet.add(item.nodeId);
            masteredSet.delete(item.nodeId);
            earnedXp += 10;
          }
        }

        const streakInfo = computeNextStreak(prev);
        const next: LearnerProgress = {
          ...prev,
          masteredNodeIds: Array.from(masteredSet),
          gapNodeIds: Array.from(gapSet),
          xp: prev.xp + earnedXp,
          ...streakInfo,
        };
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore.
        }
        return next;
      });
    },
    []
  );

  const resetProgress = useCallback(() => {
    persist(DEFAULT_PROGRESS);
  }, [persist]);

  return (
    <ProgressContext.Provider
      value={{
        progress,
        recordProbeOutcome,
        recordRootGapResolved,
        recordKnowledgeCheckBatch,
        resetProgress,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  return useContext(ProgressContext);
}
