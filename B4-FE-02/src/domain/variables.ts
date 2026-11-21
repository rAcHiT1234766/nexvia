import { buildGraph, findAncestors } from './graph';
import { describeNodeOutput } from './nodes/registry';
import { listPaths } from './paths';
import type { Workflow, WorkflowNode } from './types';

export interface Variable {
  // What goes between the braces, such as 'steps.n_abc123.body.id'.
  path: string;
  // The same path inside the node's own data, shown under the node's name.
  label: string;
}

export interface VariableGroup {
  nodeId: string;
  nodeName: string;
  variables: Variable[];
}

function groupFor(node: WorkflowNode, prefix: string): VariableGroup {
  return {
    nodeId: node.id,
    nodeName: node.name,
    variables: listPaths(describeNodeOutput(node)).map((label) => ({
      path: `${prefix}.${label}`,
      label,
    })),
  };
}

/**
 * The data a node can use: the trigger's sample payload, plus the outputs of the nodes upstream
 * of it. Nodes downstream or on other branches haven't run yet, so they're left out.
 */
export function listAvailableVariables(
  workflow: Pick<Workflow, 'nodes' | 'edges'>,
  nodeId: string,
): VariableGroup[] {
  const ancestors = findAncestors(buildGraph(workflow), nodeId);
  const trigger = workflow.nodes.find((node) => node.kind === 'trigger');
  // Workflow order rather than graph order keeps the list stable while nodes get connected.
  const upstreamSteps = workflow.nodes.filter(
    (node) => node.kind !== 'trigger' && node.id !== nodeId && ancestors.has(node.id),
  );

  return [
    ...(trigger ? [groupFor(trigger, 'trigger')] : []),
    ...upstreamSteps.map((node) => groupFor(node, `steps.${node.id}`)),
  ].filter((group) => group.variables.length > 0);
}
