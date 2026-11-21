import { nodeDefinitions } from './nodes/registry';
import type { Workflow } from './types';

export interface ConnectionAttempt {
  source: string;
  target: string;
  sourceHandle?: string | null;
}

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
  return !edges.some((edge) => edge.source === source && edge.sourceHandle === sourceHandle);
}
