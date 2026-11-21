import { createId } from '@/lib/ids';

import { nodeConfigFromSpec } from '../nodes/registry';
import { workflowNodeSchema, type Workflow, type WorkflowEdge } from '../types';

import { layoutLeftToRight } from './fallbackLayout';
import { listNextTargets } from './next';
import { formatSpecIssues } from './specIssues';
import { workflowSpecSchema, type WorkflowSpec } from './specSchema';

export type FromSpecResult = { ok: true; workflow: Workflow } | { ok: false; errors: string[] };

function edgesFrom({ nodes }: WorkflowSpec): WorkflowEdge[] {
  return nodes.flatMap(({ id, type, next }) =>
    listNextTargets(type, next).flatMap(([sourceHandle, target]) =>
      target === null ? [] : [{ id: createId('e'), source: id, target, sourceHandle }],
    ),
  );
}

/**
 * Rebuilds a workflow from an imported spec. Positions come from `layout`, or a simple
 * left-to-right layout when it's missing. Never throws: a file that doesn't match the spec
 * returns a readable error for each problem instead.
 */
export function fromSpec(input: unknown): FromSpecResult {
  const parsed = workflowSpecSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, errors: formatSpecIssues(parsed.error) };
  }

  const spec = parsed.data;
  const edges = edgesFrom(spec);
  const fallbackPositions = layoutLeftToRight(
    spec.nodes.map((node) => node.id),
    edges,
    spec.entryNodeId,
  );
  // Parsing pairs each node's kind with its config type, as createNode does.
  const nodes = spec.nodes.map((node) =>
    workflowNodeSchema.parse({
      id: node.id,
      kind: node.type,
      name: node.name,
      description: node.description,
      config: nodeConfigFromSpec(node.type, node.config),
      position: spec.layout?.[node.id] ?? fallbackPositions.get(node.id),
    }),
  );

  return {
    ok: true,
    workflow: { id: spec.id, name: spec.name, description: spec.description, nodes, edges },
  };
}
