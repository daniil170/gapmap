import { Suspense } from "react";
import { WorkspaceClient } from "@/components/WorkspaceClient";

export default function WorkspacePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] font-mono text-xs text-[var(--text-muted)]">
          Loading Gap Map Workspace...
        </div>
      }
    >
      <WorkspaceClient />
    </Suspense>
  );
}
