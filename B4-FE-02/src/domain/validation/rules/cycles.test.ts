import { testContext, testEdge, testNode } from '../../testing/testWorkflow';

import { checkCycles } from './cycles';

const actions = ['A', 'B', 'C'].map((id) => testNode(id, 'action'));

describe('checkCycles', () => {
  it('passes when every path comes to an end', () => {
    const context = testContext(actions, [testEdge('A', 'B'), testEdge('B', 'C')]);

    expect(checkCycles(context)).toEqual([]);
  });

  it('names every node in a loop and highlights its nodes and edges', () => {
    const context = testContext(actions, [
      testEdge('A', 'B'),
      testEdge('B', 'C'),
      testEdge('C', 'A'),
    ]);

    expect(checkCycles(context)).toEqual([
      {
        code: 'CYCLE_DETECTED',
        severity: 'error',
        message:
          "'A', 'B' and 'C' form a loop, so the workflow would never finish. Remove one of the connections between them.",
        nodeIds: ['A', 'B', 'C'],
        edgeIds: ['A->B', 'B->C', 'C->A'],
      },
    ]);
  });

  it('explains a node that connects to itself', () => {
    const [issue] = checkCycles(testContext(actions, [testEdge('A', 'A')]));

    expect(issue?.message).toBe(
      "'A' connects to itself, so the workflow would never finish. Remove that connection.",
    );
  });
});
