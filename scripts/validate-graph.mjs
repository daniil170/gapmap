import fs from "node:fs";
import path from "node:path";

const graphPath = path.resolve(process.cwd(), "src/data/knowledge-graph.json");
const miscPath = path.resolve(process.cwd(), "src/data/misconceptions.json");
const presetsPath = path.resolve(process.cwd(), "src/data/demo-presets.json");

const graph = JSON.parse(fs.readFileSync(graphPath, "utf8"));
const misc = JSON.parse(fs.readFileSync(miscPath, "utf8"));
const presets = JSON.parse(fs.readFileSync(presetsPath, "utf8"));

const nodeMap = new Map(graph.nodes.map((n) => [n.id, n]));
const miscSet = new Set(misc.misconceptions.map((m) => m.id));
const errors = [];

for (const node of graph.nodes) {
  if (![1, 2, 3, 4].includes(node.layer)) {
    errors.push(`Invalid layer on ${node.id}`);
  }
  if (!Array.isArray(node.probes) || node.probes.length < 2) {
    errors.push(`Node ${node.id} must have at least 2 probes`);
  }
  for (const probe of node.probes ?? []) {
    if (!Array.isArray(probe.options) || probe.options.length !== 4) {
      errors.push(`Probe ${probe.id} must have 4 options`);
    }
    if (!probe.options?.includes(probe.correctAnswer)) {
      errors.push(`Probe ${probe.id} correctAnswer not in options`);
    }
  }
  if (!node.remediation || (node.remediation.practiceItems ?? []).length < 3) {
    errors.push(`Node ${node.id} must have at least 3 remediation items`);
  }
  for (const item of node.remediation?.practiceItems ?? []) {
    if (!item.options?.includes(item.correctAnswer)) {
      errors.push(`Practice item ${item.id} correctAnswer not in options`);
    }
  }
  for (const prereq of node.prerequisites) {
    if (!nodeMap.has(prereq)) {
      errors.push(`Node ${node.id} references unknown prereq ${prereq}`);
    }
    if (prereq === node.id) {
      errors.push(`Node ${node.id} references itself`);
    }
  }
  for (const mId of node.misconceptions) {
    if (!miscSet.has(mId)) {
      errors.push(`Node ${node.id} references unknown misconception ${mId}`);
    }
  }
}

for (const m of misc.misconceptions) {
  if (!nodeMap.has(m.targetNodeId)) {
    errors.push(`Misconception ${m.id} targets unknown node ${m.targetNodeId}`);
  }
}

for (const p of presets.presets) {
  if (!nodeMap.has(p.expectedRootNodeId)) {
    errors.push(`Preset ${p.id} has unknown expectedRootNodeId`);
  }
  if (!nodeMap.has(p.expectedSymptomNodeId)) {
    errors.push(`Preset ${p.id} has unknown expectedSymptomNodeId`);
  }
  if (!miscSet.has(p.misconceptionId)) {
    errors.push(`Preset ${p.id} has unknown misconceptionId`);
  }
}

// Kahn's algorithm for DAG acyclicity
const inDegree = new Map();
const dependents = new Map();
for (const n of graph.nodes) {
  inDegree.set(n.id, 0);
  dependents.set(n.id, []);
}
for (const n of graph.nodes) {
  for (const prereq of n.prerequisites) {
    inDegree.set(n.id, (inDegree.get(n.id) ?? 0) + 1);
    dependents.get(prereq)?.push(n.id);
  }
}
const queue = [];
for (const [id, deg] of inDegree.entries()) {
  if (deg === 0) queue.push(id);
}
let visited = 0;
while (queue.length > 0) {
  const cur = queue.shift();
  visited++;
  for (const dep of dependents.get(cur) ?? []) {
    const next = inDegree.get(dep) - 1;
    inDegree.set(dep, next);
    if (next === 0) queue.push(dep);
  }
}
if (visited !== graph.nodes.length) {
  errors.push(`Cycle detected in knowledge graph (${visited}/${graph.nodes.length} sorted)`);
}

if (errors.length > 0) {
  console.error("Validation failed:\n" + errors.join("\n"));
  process.exit(1);
}

console.log(
  `Validated ${graph.nodes.length} nodes (acyclic DAG), ${misc.misconceptions.length} misconceptions, ${presets.presets.length} demo presets.`
);
