import { testEdge, testNode, testWorkflow } from '../testing/testWorkflow';

import { nodeStatusAt, traversedEdgeIdsAt } from './progress';
import { simulateWorkflow } from './simulateWorkflow';

// start -> check -(yes)-> notify
//               -(no)--> archive
function runWith(total: number, notifyStatus = 200) {
  const workflow = testWorkflow(
    [
      testNode('start', 'trigger'),
      testNode('check', 'condition', {
        rules: [{ id: 'r1', field: 'trigger.total', operator: 'greater_than', value: '100' }],
      }),
      testNode('notify', 'action', { mockResponse: { status: notifyStatus, body: '{}' } }),
      testNode('archive', 'delay'),
    ],
    [
      testEdge('start', 'check'),
      testEdge('check', 'notify', 'true'),
      testEdge('check', 'archive', 'false'),
    ],
  );
  return simulateWorkflow(workflow, { total }, 0);
}

const statusesAt = (run: ReturnType<typeof runWith>, cursor: number) =>
  ['start', 'check', 'notify', 'archive'].map((id) => nodeStatusAt(run, cursor, id));

describe('nodeStatusAt', () => {
  it('marks the step on show active and the steps before it completed', () => {
    const run = runWith(500);

    expect(statusesAt(run, 0)).toEqual(['active', undefined, undefined, undefined]);
    expect(statusesAt(run, 1)).toEqual(['completed', 'active', undefined, undefined]);
  });

  it('greys out the branch not taken once the replay reaches the end', () => {
    expect(statusesAt(runWith(500), 2)).toEqual(['completed', 'completed', 'active', 'skipped']);
    expect(statusesAt(runWith(50), 2)).toEqual(['completed', 'completed', 'skipped', 'active']);
  });

  it('marks the node of a failed step as failed', () => {
    expect(statusesAt(runWith(500, 500), 2)).toEqual([
      'completed',
      'completed',
      'failed',
      'skipped',
    ]);
  });

  it('keeps a failed step marked failed once the run has moved on down its failure path', () => {
    const workflow = testWorkflow(
      [
        testNode('start', 'trigger'),
        testNode('notify', 'action', { mockResponse: { status: 500, body: '{}' } }),
        testNode('alert', 'delay'),
      ],
      [testEdge('start', 'notify'), testEdge('notify', 'alert', 'failure')],
    );
    const run = simulateWorkflow(workflow, {}, 0);

    expect(['start', 'notify', 'alert'].map((id) => nodeStatusAt(run, 2, id))).toEqual([
      'completed',
      'failed',
      'active',
    ]);
  });
});

describe('traversedEdgeIdsAt', () => {
  it('collects the edges the run followed to reach the step on show', () => {
    const run = runWith(500);

    expect(traversedEdgeIdsAt(run, 0)).toEqual(new Set());
    expect(traversedEdgeIdsAt(run, 2)).toEqual(new Set(['start->check', 'check->notify']));
  });
});
