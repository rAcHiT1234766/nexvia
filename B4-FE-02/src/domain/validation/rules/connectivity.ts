import type { Graph } from '../../graph';
import { nodeDefinitions } from '../../nodes/registry';
import type { WorkflowEdge } from '../../types';
import type { ValidationRule } from '../context';
import { createIssue } from '../issues';
import { joinWithAnd, quoteName } from '../naming';

function isDisconnected(graph: Graph, nodeId: string): boolean {
  return !graph.incoming.get(nodeId)?.length && !graph.outgoing.get(nodeId)?.length;
}

// A trigger on its own is reported as an empty workflow instead.
export const checkDisconnectedNodes: ValidationRule = ({ nodes, graph }) =>
  nodes.length < 2
    ? []
    : nodes
        .filter((node) => isDisconnected(graph, node.id))
        .map((node) =>
          createIssue(
            'DISCONNECTED_NODE',
            `${quoteName(node)} isn't connected to anything. Connect it to the workflow or delete it.`,
            [node.id],
          ),
        );

// Disconnected nodes are already reported, and without a trigger nothing could be reached.
export const checkUnreachableNodes: ValidationRule = ({ nodes, graph, triggers, reachable }) =>
  triggers.length === 0
    ? []
    : nodes
        .filter((node) => !reachable.has(node.id) && !isDisconnected(graph, node.id))
        .map((node) =>
          createIssue(
            'UNREACHABLE_NODE',
            `${quoteName(node)} can't be reached from the trigger. Connect it to an earlier step or delete it.`,
            [node.id],
          ),
        );

// Only nodes with branches, like a condition's Yes and No, need every output connected. A failure
// output is optional, so it's never listed.
export const checkMissingBranches: ValidationRule = ({ nodes, graph }) =>
  nodes.flatMap((node) => {
    const { outputHandles, outputLabels } = nodeDefinitions[node.kind];
    if (outputHandles.length < 2 || isDisconnected(graph, node.id)) {
      return [];
    }
    const connected = new Set(graph.outgoing.get(node.id)?.map((edge) => edge.sourceHandle));
    const missing = outputHandles
      .filter((handle) => !connected.has(handle))
      .map((handle) => outputLabels?.[handle] ?? handle);
    if (missing.length === 0) {
      return [];
    }
    const paths = missing.length === 1 ? 'path' : 'paths';
    const outputs = missing.length === 1 ? 'that output' : 'those outputs';
    return [
      createIssue(
        'MISSING_BRANCH',
        `${quoteName(node)} has nothing on its ${joinWithAnd(missing)} ${paths}, so runs that go that way stop there. Connect ${outputs} to the next step.`,
        [node.id],
      ),
    ];
  });

function groupByHandle(edges: readonly WorkflowEdge[]): Map<string, WorkflowEdge[]> {
  const groups = new Map<string, WorkflowEdge[]>();
  for (const edge of edges) {
    groups.set(edge.sourceHandle, [...(groups.get(edge.sourceHandle) ?? []), edge]);
  }
  return groups;
}

// The editor allows one edge per output, but an imported workflow could have more.
export const checkMultipleOutgoing: ValidationRule = ({ nodes, graph }) =>
  nodes.flatMap((node) =>
    [...groupByHandle(graph.outgoing.get(node.id) ?? [])]
      .filter(([, edges]) => edges.length > 1)
      .map(([handle, edges]) => {
        const label = nodeDefinitions[node.kind].outputLabels?.[handle];
        const output = label ? `its ${label} output` : 'it';
        return createIssue(
          'MULTIPLE_OUTGOING',
          `${quoteName(node)} has ${edges.length} connections leaving ${output}. Steps run one after another, so keep one connection and delete the others.`,
          [node.id],
          edges.map((edge) => edge.id),
        );
      }),
  );
