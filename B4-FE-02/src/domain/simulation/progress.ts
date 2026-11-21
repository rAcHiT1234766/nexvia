import type { SimulationRun } from './types';

export type NodeRunStatus = 'active' | 'completed' | 'failed' | 'skipped';

/**
 * How a node shows at a point in the replay. The node of the step on show is active, or failed
 * if that step failed. Nodes the run passed earlier are completed, and nodes it never reached
 * show as skipped once the replay is at the last step.
 */
export function nodeStatusAt(
  run: SimulationRun,
  cursor: number,
  nodeId: string,
): NodeRunStatus | undefined {
  const step = run.steps[cursor];
  if (step?.nodeId === nodeId) {
    return step.status === 'failed' ? 'failed' : 'active';
  }
  const firstVisit = run.steps.findIndex((earlier) => earlier.nodeId === nodeId);
  if (firstVisit !== -1 && firstVisit < cursor) {
    return 'completed';
  }
  const isAtEnd = cursor >= run.steps.length - 1;
  return isAtEnd && run.skippedNodeIds.includes(nodeId) ? 'skipped' : undefined;
}

/** The edges the run followed to reach the step on show. */
export function traversedEdgeIdsAt(run: SimulationRun, cursor: number): Set<string> {
  return new Set(run.steps.slice(0, cursor).flatMap((step) => step.traversedEdgeId ?? []));
}
