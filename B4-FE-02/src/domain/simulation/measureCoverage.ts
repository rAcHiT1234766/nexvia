import { buildGraph } from '../graph';
import type { Workflow } from '../types';

import type { SimulationRun } from './types';

export interface Coverage {
  pathCount: number;
  stepCount: number;
  // The paths no run took, as edge ids, and the steps no run reached.
  untestedEdgeIds: string[];
  untestedNodeIds: string[];
}

/**
 * Which paths and steps a set of runs tested. A path is a connected output of a step that has
 * more than one, such as a condition's Yes and No, or an action's usual next step and its
 * failure path. A step with a single way on leaves the run no choice, so it adds no paths.
 */
export function measureCoverage(
  workflow: Pick<Workflow, 'nodes' | 'edges'>,
  runs: readonly SimulationRun[],
): Coverage {
  const graph = buildGraph(workflow);
  const steps = runs.flatMap((run) => run.steps);
  const takenEdgeIds = new Set(steps.flatMap((step) => step.traversedEdgeId ?? []));
  const reachedNodeIds = new Set(steps.map((step) => step.nodeId));
  const pathEdges = [...graph.outgoing.values()].filter((edges) => edges.length > 1).flat();

  return {
    pathCount: pathEdges.length,
    stepCount: graph.nodeIds.length,
    untestedEdgeIds: pathEdges.filter((edge) => !takenEdgeIds.has(edge.id)).map((edge) => edge.id),
    untestedNodeIds: graph.nodeIds.filter((id) => !reachedNodeIds.has(id)),
  };
}
