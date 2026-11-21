import type { Workflow, WorkflowEdge, WorkflowNode } from '../types';

import { testEdge, testNode, testWorkflow } from './testWorkflow';

const kindsInTurn = ['action', 'condition', 'action', 'delay'] as const;
const STEPS_PER_ROW = 20;

export const largeWorkflowEvent = { order: { id: 'A-1' } };

function buildStep(index: number, lastActionId: string): WorkflowNode {
  const id = `n${index}`;
  const kind = kindsInTurn[index % kindsInTurn.length] ?? 'action';
  if (kind === 'condition') {
    return testNode(id, kind, {
      rules: [{ id: `r${index}`, field: 'trigger.order.id', operator: 'is_not_empty', value: '' }],
    });
  }
  if (kind === 'action') {
    const url = `https://api.example.com/{{trigger.order.id}}/{{steps.${lastActionId}.body.id}}`;
    return testNode(id, kind, { http: { method: 'POST', url, headers: [], query: [], body: '' } });
  }
  return testNode(id, kind);
}

/**
 * A valid chain of `size` steps for performance checks, laid out in rows. Each condition's No
 * path skips a step and joins again, and every action reads the trigger and the action before
 * it. A run with `largeWorkflowEvent` takes every Yes path, so it visits every step.
 */
export function generateLargeWorkflow(size: number): Workflow {
  const samplePayload = JSON.stringify(largeWorkflowEvent);
  const nodes = [testNode('n0', 'trigger', { samplePayload })];
  const edges: WorkflowEdge[] = [];
  let lastActionId = 'n0';
  for (let index = 1; index < size; index += 1) {
    const previous = nodes[index - 1];
    const step = buildStep(index, lastActionId);
    if (previous?.kind === 'condition') {
      edges.push(testEdge(previous.id, step.id, 'true'));
      if (index + 1 < size) {
        edges.push(testEdge(previous.id, `n${index + 1}`, 'false'));
      }
    } else if (previous) {
      edges.push(testEdge(previous.id, step.id));
    }
    lastActionId = step.kind === 'action' ? step.id : lastActionId;
    nodes.push(step);
  }
  const placed = nodes.map((node, index) => ({
    ...node,
    position: { x: (index % STEPS_PER_ROW) * 300, y: Math.floor(index / STEPS_PER_ROW) * 200 },
  }));
  return testWorkflow(placed, edges);
}
