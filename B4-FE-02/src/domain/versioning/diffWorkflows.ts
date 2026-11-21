import type { Workflow, WorkflowEdge, WorkflowNode } from '../types';

import { diffValues, type FieldChange } from './diffValues';

export interface NodeChange {
  node: WorkflowNode;
  changes: FieldChange[];
}

// A type rather than an interface, so Object.values knows every value is a list.
export type WorkflowDiff = {
  workflowChanges: FieldChange[];
  addedNodes: WorkflowNode[];
  removedNodes: WorkflowNode[];
  changedNodes: NodeChange[];
  movedNodes: WorkflowNode[];
  addedEdges: WorkflowEdge[];
  removedEdges: WorkflowEdge[];
};

// A blank description and a missing one mean the same thing.
const textOf = ({ name, description }: { name: string; description?: string }) => ({
  name,
  description: description ?? '',
});

// Edge ids are internal and change on import or when a connection is redrawn, so connections
// are matched by what they join.
const edgeKey = ({ source, sourceHandle, target }: WorkflowEdge) =>
  `${source}:${sourceHandle}->${target}`;

function hasMoved(before: WorkflowNode, after: WorkflowNode): boolean {
  return before.position.x !== after.position.x || before.position.y !== after.position.y;
}

/**
 * What changed between two versions of a workflow. Steps are matched by id. A step's changes
 * cover its name, description and settings, with setting paths such as `rules[0].value`;
 * position changes are reported separately as moves.
 */
export function diffWorkflows(before: Workflow, after: Workflow): WorkflowDiff {
  const beforeNodeById = new Map(before.nodes.map((node) => [node.id, node]));
  const afterNodeIds = new Set(after.nodes.map((node) => node.id));
  const keptNodes = after.nodes.flatMap((node) => {
    const previous = beforeNodeById.get(node.id);
    return previous ? [{ previous, node }] : [];
  });
  const beforeEdgeKeys = new Set(before.edges.map(edgeKey));
  const afterEdgeKeys = new Set(after.edges.map(edgeKey));

  return {
    workflowChanges: diffValues(textOf(before), textOf(after)),
    addedNodes: after.nodes.filter((node) => !beforeNodeById.has(node.id)),
    removedNodes: before.nodes.filter((node) => !afterNodeIds.has(node.id)),
    changedNodes: keptNodes.flatMap(({ previous, node }) => {
      const changes = [
        ...diffValues(textOf(previous), textOf(node)),
        ...diffValues(previous.config, node.config),
      ];
      return changes.length > 0 ? [{ node, changes }] : [];
    }),
    movedNodes: keptNodes
      .filter(({ previous, node }) => hasMoved(previous, node))
      .map(({ node }) => node),
    addedEdges: after.edges.filter((edge) => !beforeEdgeKeys.has(edgeKey(edge))),
    removedEdges: before.edges.filter((edge) => !afterEdgeKeys.has(edgeKey(edge))),
  };
}

export function hasDifferences(diff: WorkflowDiff): boolean {
  return Object.values(diff).some((changes) => changes.length > 0);
}
