import { buildGraph, type Graph } from '../graph';
import { collectNodeReferences, simulateNode } from '../nodes/registry';
import { readPath } from '../paths';
import type { Workflow, WorkflowEdge, WorkflowNode } from '../types';

import type { RunContext, SimulationRun, SimulationStatus, SimulationStep } from './types';

// Validation blocks loops, but a run must still end if it's bypassed.
export const MAX_STEPS = 1000;

// Nodes without branches leave by their only output.
function pickNextEdge(graph: Graph, nodeId: string, branch: string | undefined) {
  return graph.outgoing
    .get(nodeId)
    ?.find((edge) => branch === undefined || edge.sourceHandle === branch);
}

function missingValueLogs(node: WorkflowNode, context: RunContext): string[] {
  const missingPaths = new Set(
    collectNodeReferences(node).filter((path) => readPath(context, path) === undefined),
  );
  return [...missingPaths].map((path) => `There's no value at ${path} in this run.`);
}

// The trigger's output is the event, which the context already holds, and conditions output
// nothing. Every other output is added under the node's id.
function addOutput(context: RunContext, node: WorkflowNode, output: unknown): RunContext {
  if (node.kind === 'trigger' || output === undefined) {
    return context;
  }
  return { ...context, steps: { ...context.steps, [node.id]: output } };
}

/**
 * Runs the workflow from its trigger with a mock event and records every step, so the UI can
 * replay the run. Nothing is called for real: actions answer with their mock responses and
 * delays move a virtual clock that starts at `startTime`. The run stops at the first failed
 * step, or after MAX_STEPS if the workflow loops.
 */
export function simulateWorkflow(
  workflow: Workflow,
  mockEvent: unknown,
  startTime: number,
): SimulationRun {
  const graph = buildGraph(workflow);
  const steps: SimulationStep[] = [];
  let context: RunContext = { trigger: mockEvent, steps: {} };
  let clockMs = 0;
  let status: SimulationStatus = 'completed';
  let current: WorkflowNode | undefined = workflow.nodes.find((node) => node.kind === 'trigger');

  while (current) {
    if (steps.length === MAX_STEPS) {
      status = 'step_limit_reached';
      break;
    }
    const { delayMs = 0, ...result } = simulateNode(current, context, startTime + clockMs);
    // Typed by hand, since `current` is reassigned from it below.
    const nextEdge: WorkflowEdge | undefined = result.error
      ? undefined
      : pickNextEdge(graph, current.id, result.branch);
    steps.push({
      ...result,
      index: steps.length,
      nodeId: current.id,
      status: result.error ? 'failed' : 'completed',
      startedAtMs: clockMs,
      input: context,
      traversedEdgeId: nextEdge?.id,
      logs: [...missingValueLogs(current, context), ...result.logs],
    });
    if (result.error) {
      status = 'failed';
      break;
    }
    context = addOutput(context, current, result.output);
    clockMs += delayMs;
    current = nextEdge ? graph.nodeById.get(nextEdge.target) : undefined;
  }

  const visitedIds = new Set(steps.map((step) => step.nodeId));
  return {
    status,
    steps,
    skippedNodeIds: graph.nodeIds.filter((id) => !visitedIds.has(id)),
    finalContext: context,
    totalSimulatedMs: clockMs,
  };
}
