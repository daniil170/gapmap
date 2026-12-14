import demoPresetsJson from "@/data/demo-presets.json";
import knowledgeGraphJson from "@/data/knowledge-graph.json";
import misconceptionsJson from "@/data/misconceptions.json";
import {
  DemoPreset,
  DemoPresetsDataSchema,
  KnowledgeGraphDataSchema,
  KnowledgeNode,
  Misconception,
  MisconceptionCatalogSchema,
} from "@/types/graph";

let cachedNodes: KnowledgeNode[] | null = null;
let cachedNodeMap: Map<string, KnowledgeNode> | null = null;
let cachedMisconceptions: Misconception[] | null = null;
let cachedMisconceptionMap: Map<string, Misconception> | null = null;
let cachedPresets: DemoPreset[] | null = null;

/**
 * Loads and schema-validates the curated knowledge graph nodes.
 */
export function loadKnowledgeGraph(): KnowledgeNode[] {
  if (!cachedNodes) {
    const parsed = KnowledgeGraphDataSchema.parse(knowledgeGraphJson);
    cachedNodes = parsed.nodes;
  }
  return cachedNodes;
}

/**
 * Returns a lookup map of node ID -> KnowledgeNode.
 */
export function getKnowledgeNodeMap(): Map<string, KnowledgeNode> {
  if (!cachedNodeMap) {
    const nodes = loadKnowledgeGraph();
    cachedNodeMap = new Map(nodes.map((node) => [node.id, node]));
  }
  return cachedNodeMap;
}

/**
 * Returns all valid node IDs in the knowledge graph.
 */
export function getAllowedNodeIds(): string[] {
  return loadKnowledgeGraph().map((node) => node.id);
}

/**
 * Loads and schema-validates the misconception catalog.
 */
export function loadMisconceptions(): Misconception[] {
  if (!cachedMisconceptions) {
    const parsed = MisconceptionCatalogSchema.parse(misconceptionsJson);
    cachedMisconceptions = parsed.misconceptions;
  }
  return cachedMisconceptions;
}

/**
 * Returns a lookup map of misconception ID -> Misconception.
 */
export function getMisconceptionMap(): Map<string, Misconception> {
  if (!cachedMisconceptionMap) {
    const items = loadMisconceptions();
    cachedMisconceptionMap = new Map(items.map((item) => [item.id, item]));
  }
  return cachedMisconceptionMap;
}

/**
 * Returns all valid misconception IDs in the catalog.
 */
export function getAllowedMisconceptionIds(): string[] {
  return loadMisconceptions().map((item) => item.id);
}

/**
 * Loads and schema-validates the one-click demo presets.
 */
export function loadDemoPresets(): DemoPreset[] {
  if (!cachedPresets) {
    const parsed = DemoPresetsDataSchema.parse(demoPresetsJson);
    cachedPresets = parsed.presets;
  }
  return cachedPresets;
}
