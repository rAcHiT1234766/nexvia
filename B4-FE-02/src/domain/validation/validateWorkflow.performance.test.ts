import { testEdge, testNode, testWorkflow } from '../testing/testWorkflow';
import type { Workflow, WorkflowEdge, WorkflowNode } from '../types';

import { validateWorkflow } from './validateWorkflow';

const kindsInTurn = ['action', 'condition', 'action', 'delay'] as const;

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

// A long chain where each condition's No path skips a step and joins again, and every action
// reads the trigger and the action before it.
function buildLargeWorkflow(size: number): Workflow {
  const nodes = [testNode('n0', 'trigger', { samplePayload: '{"order":{"id":"A-1"}}' })];
  const edges: WorkflowEdge[] = [];
  let lastActionId = 'n0';
  for (let index = 1; index < size; index += 1) {
    const previous = nodes[index - 1];
    const step = buildStep(index, lastActionId);
    if (previous?.kind === 'condition') {
      edges.push(
        testEdge(previous.id, step.id, 'true'),
        testEdge(previous.id, `n${index + 1}`, 'false'),
      );
    } else if (previous) {
      edges.push(testEdge(previous.id, step.id));
    }
    lastActionId = step.kind === 'action' ? step.id : lastActionId;
    nodes.push(step);
  }
  return testWorkflow(nodes, edges);
}

// Other test files share the CPU, so the fastest run is the best measure of the work itself.
function fastestDuration(run: () => void, times: number): number {
  const durations = Array.from({ length: times }, () => {
    const started = performance.now();
    run();
    return performance.now() - started;
  });
  return Math.min(...durations);
}

describe('validateWorkflow performance', () => {
  it('checks a 500-step workflow in under 50 ms (AC-3d)', () => {
    const workflow = buildLargeWorkflow(500);
    const result = validateWorkflow(workflow);

    expect(result.errorCount).toBe(0);
    expect(fastestDuration(() => validateWorkflow(workflow), 10)).toBeLessThan(50);
  });
});
