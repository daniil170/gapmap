import { z } from "zod";

/**
 * Diagnostic state of a knowledge graph node during a session.
 */
export const NodeStateSchema = z.enum([
  "unknown",
  "mastered",
  "suspected",
  "gap",
]);

export type NodeState = z.infer<typeof NodeStateSchema>;

/**
 * Curriculum layer of a knowledge graph node.
 */
export const GraphLayerSchema = z.enum([
  "target_topic",
  "algebraic_manipulation",
  "foundational_prerequisites",
]);

export type GraphLayer = z.infer<typeof GraphLayerSchema>;

/**
 * A short diagnostic question (micro-probe) tied to a knowledge node.
 */
export const MicroProbeSchema = z.object({
  id: z.string().min(1),
  prompt: z.string().min(1),
  expectedAnswer: z.string().min(1),
  acceptableAnswers: z.array(z.string()).default([]),
  hint: z.string().optional(),
});

export type MicroProbe = z.infer<typeof MicroProbeSchema>;

/**
 * A targeted practice item for remediating a confirmed root gap.
 */
export const PracticeItemSchema = z.object({
  id: z.string().min(1),
  prompt: z.string().min(1),
  expectedAnswer: z.string().min(1),
  acceptableAnswers: z.array(z.string()).default([]),
  explanation: z.string().min(1),
});

export type PracticeItem = z.infer<typeof PracticeItemSchema>;

/**
 * Micro-remediation content for a knowledge node.
 */
export const RemediationContentSchema = z.object({
  summary: z.string().min(1),
  keyRule: z.string().min(1),
  workedExample: z.string().min(1),
  practiceItems: z.array(PracticeItemSchema).min(1),
});

export type RemediationContent = z.infer<typeof RemediationContentSchema>;

/**
 * A single concept node in the prerequisite knowledge graph.
 */
export const KnowledgeNodeSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  layer: GraphLayerSchema,
  gradeLevel: z.string().min(1),
  description: z.string().min(1),
  prerequisites: z.array(z.string()),
  probes: z.array(MicroProbeSchema),
  misconceptions: z.array(z.string()),
  remediation: RemediationContentSchema.optional(),
});

export type KnowledgeNode = z.infer<typeof KnowledgeNodeSchema>;

/**
 * Root schema for `knowledge-graph.json`.
 */
export const KnowledgeGraphDataSchema = z.object({
  version: z.string().min(1),
  domain: z.string().min(1),
  nodes: z.array(KnowledgeNodeSchema),
});

export type KnowledgeGraphData = z.infer<typeof KnowledgeGraphDataSchema>;

/**
 * A cataloged algebra misconception linked to knowledge graph nodes.
 */
export const MisconceptionSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  exampleError: z.string().min(1),
  correctionHint: z.string().min(1),
  relatedNodeIds: z.array(z.string()),
});

export type Misconception = z.infer<typeof MisconceptionSchema>;

/**
 * Root schema for `misconceptions.json`.
 */
export const MisconceptionCatalogSchema = z.object({
  version: z.string().min(1),
  misconceptions: z.array(MisconceptionSchema),
});

export type MisconceptionCatalog = z.infer<typeof MisconceptionCatalogSchema>;

/**
 * A one-click demo preset for testing and judge walkthroughs.
 */
export const DemoPresetSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  subtitle: z.string().min(1),
  problem: z.string().min(1),
  steps: z.array(z.string().min(1)).min(1),
  expectedRootNodeId: z.string().optional(),
  description: z.string().min(1),
});

export type DemoPreset = z.infer<typeof DemoPresetSchema>;

/**
 * Root schema for `demo-presets.json`.
 */
export const DemoPresetsDataSchema = z.object({
  version: z.string().min(1),
  presets: z.array(DemoPresetSchema),
});

export type DemoPresetsData = z.infer<typeof DemoPresetsDataSchema>;
