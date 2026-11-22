import { buildGraph, type Graph } from '../graph';
import { nodeDefinitions, toNodeSpecConfig } from '../nodes/registry';
import type { NodeKind, Workflow, WorkflowNode } from '../types';

import { buildNext, listTransitions, type SpecNext } from './next';
import { formatSpecIssues } from './specIssues';
import { SPEC_VERSION, workflowSpecSchema, type WorkflowSpec } from './specSchema';

export type ToSpecResult = { ok: true; spec: WorkflowSpec } | { ok: false; errors: string[] };

interface OrderableNode {
  id: string;
  type: NodeKind;
  next: SpecNext;
  onFailure?: string;
}

// The failure path is only listed when there is one, so files without them look as before.
function transitionsFor(node: WorkflowNode, graph: Graph) {
  const outgoing = graph.outgoing.get(node.id) ?? [];
  const targetOf = (handle: string) =>
    outgoing.find((edge) => edge.sourceHandle === handle)?.target ?? null;
  const { failureHandle } = nodeDefinitions[node.kind];
  const onFailure = failureHandle && targetOf(failureHandle);
  return { next: buildNext(node.kind, targetOf), ...(onFailure && { onFailure }) };
}

// Breadth-first from the trigger, following outputs in order (Yes before No, then the failure
// path), then any nodes that can't be reached, by id. The order never depends on when nodes or
// edges were drawn.
function orderFromEntry<TNode extends OrderableNode>(nodes: TNode[], entryNodeId: string) {
  const nodeById = new Map(nodes.map((node) => [node.id, node]));
  const orderedIds = new Set(nodeById.has(entryNodeId) ? [entryNodeId] : []);
  // Iterating a Set also visits values added during the loop.
  for (const id of orderedIds) {
    const node = nodeById.get(id);
    for (const [, target] of node ? listTransitions(node) : []) {
      if (target !== null && nodeById.has(target)) {
        orderedIds.add(target);
      }
    }
  }
  // Ids are unique, so the comparison never needs to return 0.
  const rest = nodes
    .filter((node) => !orderedIds.has(node.id))
    .sort((a, b) => (a.id < b.id ? -1 : 1));
  return [...[...orderedIds].flatMap((id) => nodeById.get(id) ?? []), ...rest];
}

/**
 * Converts a workflow into the export spec, apart from the export time: transitions come from
 * the edges, design-time data such as test payloads is left out, and positions go into the
 * separate `layout` section. The result isn't checked, so a draft in progress can still be
 * compared with earlier versions.
 */
export function buildSpec(workflow: Workflow) {
  const graph = buildGraph(workflow);
  const entryNodeId = workflow.nodes.find((node) => node.kind === 'trigger')?.id ?? '';
  const nodes = orderFromEntry(
    workflow.nodes.map((node) => ({
      id: node.id,
      type: node.kind,
      name: node.name,
      description: node.description || undefined,
      config: toNodeSpecConfig(node),
      ...transitionsFor(node, graph),
    })),
    entryNodeId,
  );
  const layout = Object.fromEntries(
    nodes.flatMap(({ id }) => {
      const position = graph.nodeById.get(id)?.position;
      return position ? [[id, { x: Math.round(position.x), y: Math.round(position.y) }]] : [];
    }),
  );

  return {
    specVersion: SPEC_VERSION,
    id: workflow.id,
    name: workflow.name,
    description: workflow.description || undefined,
    entryNodeId,
    nodes,
    layout,
  };
}

/**
 * Builds the export spec and checks it against the spec schema. `version` is the number of the
 * saved version the workflow matches, if there is one.
 */
export function toSpec(workflow: Workflow, exportedAt: string, version?: number): ToSpecResult {
  const result = workflowSpecSchema.safeParse({ ...buildSpec(workflow), version, exportedAt });
  return result.success
    ? { ok: true, spec: result.data }
    : { ok: false, errors: formatSpecIssues(result.error) };
}
