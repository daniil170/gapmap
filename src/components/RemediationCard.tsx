"use client";

import { KnowledgeNode, RemediationContent } from "@/types/graph";

interface RemediationCardProps {
  node: KnowledgeNode | null;
  remediation: RemediationContent | null;
  onMarkMastered: (nodeId: string) => void;
}

export function RemediationCard({
  node,
  remediation,
  onMarkMastered,
}: RemediationCardProps) {
  if (!node) {
    return null;
  }

  return (
    <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4">
      <h2 className="text-sm font-semibold text-slate-900">
        Root Gap Remediation: {node.title}
      </h2>
      {remediation ? (
        <div className="mt-2 space-y-2 text-xs text-slate-700">
          <p>{remediation.summary}</p>
          <p className="font-mono text-slate-900">{remediation.keyRule}</p>
          <button
            type="button"
            onClick={() => onMarkMastered(node.id)}
            className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white"
          >
            Complete Remediation
          </button>
        </div>
      ) : (
        <p className="mt-1 text-xs text-slate-600">
          Remediation content will appear here once authored for this node.
        </p>
      )}
    </div>
  );
}
