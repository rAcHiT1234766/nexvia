import { buildGraph, findReachable, type Graph } from '../graph';
import { describeNodeOutput } from '../nodes/registry';
import type { Workflow, WorkflowEdge, WorkflowNode } from '../types';

import type { ValidationIssue } from './issues';

// Built once per validation, so rules don't each repeat the graph work.
export interface ValidationContext {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  graph: Graph;
  triggers: WorkflowNode[];
  // The first trigger's parsed sample payload; undefined while there's none or it's invalid.
  triggerPayload: unknown;
  // Nodes a run can reach from any trigger.
  reachable: ReadonlySet<string>;
}

export type ValidationRule = (context: ValidationContext) => ValidationIssue[];

export function buildValidationContext({
  nodes,
  edges,
}: Pick<Workflow, 'nodes' | 'edges'>): ValidationContext {
  const graph = buildGraph({ nodes, edges });
  const triggers = nodes.filter((node) => node.kind === 'trigger');
  const [firstTrigger] = triggers;
  return {
    nodes,
    edges,
    graph,
    triggers,
    triggerPayload: firstTrigger && describeNodeOutput(firstTrigger),
    reachable: findReachable(
      graph,
      triggers.map((trigger) => trigger.id),
    ),
  };
}
