import { z } from "zod";
import { DiagnosisResultSchema } from "./diagnosis";
import { NodeStateSchema } from "./graph";

/**
 * Current phase of a diagnostic and remediation session.
 */
export const TraversalPhaseSchema = z.enum([
  "idle",
  "analyzing",
  "probing",
  "root_found",
  "remediating",
  "completed",
  "no_error",
]);

export type TraversalPhase = z.infer<typeof TraversalPhaseSchema>;

/**
 * Record of a single micro-probe question answered by the student.
 */
export const ProbeAnswerRecordSchema = z.object({
  probeId: z.string().min(1),
  nodeId: z.string().min(1),
  prompt: z.string().min(1),
  studentAnswer: z.string(),
  isCorrect: z.boolean(),
  timestamp: z.number(),
});

export type ProbeAnswerRecord = z.infer<typeof ProbeAnswerRecordSchema>;

/**
 * Full client-side diagnostic session state (persisted in localStorage).
 */
export const DiagnosticSessionSchema = z.object({
  id: z.string().min(1),
  problem: z.string(),
  steps: z.array(z.string()),
  phase: TraversalPhaseSchema,
  diagnosis: DiagnosisResultSchema.nullable(),
  nodeStates: z.record(z.string(), NodeStateSchema),
  suspectedQueue: z.array(z.string()),
  visitedNodes: z.array(z.string()),
  activeNodeId: z.string().nullable(),
  activeProbeId: z.string().nullable(),
  probeHistory: z.array(ProbeAnswerRecordSchema),
  probesAsked: z.number().int().min(0),
  maxProbes: z.number().int().min(1),
  rootGapNodeId: z.string().nullable(),
  symptomToRootPath: z.array(z.string()),
  remediationCompletedIds: z.array(z.string()),
  updatedAt: z.number(),
});

export type DiagnosticSession = z.infer<typeof DiagnosticSessionSchema>;
