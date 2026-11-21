import { nodeDefinitions } from './nodes/registry';
import type { Workflow, WorkflowEdge, WorkflowNode } from './types';

export interface ConnectionAttempt {
  source: string;
  target: string;
  sourceHandle?: string | null;
}

export const leavesOutput = (
  edge: Pick<WorkflowEdge, 'source' | 'sourceHandle'>,
  source: string,
  sourceHandle: string,
) => edge.source === source && edge.sourceHandle === sourceHandle;

/**
 * Rules enforced while an edge is being drawn: no self-loops, nothing into a trigger, and one
 * edge per output. Validation reports the same problems for workflows that arrive by import.
 */
export function canConnect(
  { nodes, edges }: Pick<Workflow, 'nodes' | 'edges'>,
  { source, target, sourceHandle }: ConnectionAttempt,
): boolean {
  if (!sourceHandle || source === target) {
    return false;
  }

  const targetNode = nodes.find((node) => node.id === target);
  if (!targetNode || !nodeDefinitions[targetNode.kind].acceptsInput) {
    return false;
  }

  // Paths are sequential, so an output that is already connected can't take another edge.
  // This also rules out duplicate edges.
  return !edges.some((edge) => leavesOutput(edge, source, sourceHandle));
}

/**
 * The nodes an output can lead to, for choosing its next step without drawing an edge. The
 * output's current edge doesn't count against it, since choosing another step replaces it.
 */
export function nextStepOptions(
  { nodes, edges }: Pick<Workflow, 'nodes' | 'edges'>,
  source: string,
  sourceHandle: string,
): WorkflowNode[] {
  const otherEdges = edges.filter((edge) => !leavesOutput(edge, source, sourceHandle));
  return nodes.filter((node) =>
    canConnect({ nodes, edges: otherEdges }, { source, sourceHandle, target: node.id }),
  );
}
