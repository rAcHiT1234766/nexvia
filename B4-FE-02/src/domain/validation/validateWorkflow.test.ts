import { testEdge, testNode, testWorkflow } from '../testing/testWorkflow';

import { validateWorkflow } from './validateWorkflow';

// start -> check -(yes)-> approve, with check's No path left open (a warning).
const startNode = testNode('start', 'trigger', { samplePayload: '{"amount": 250}' });
const checkNode = testNode('check', 'condition', {
  rules: [{ id: 'r_1', field: 'trigger.amount', operator: 'greater_than', value: '100' }],
});
const approveNode = testNode('approve', 'action', {
  http: { method: 'GET', url: 'https://api.example.com', headers: [], query: [], body: '' },
});
const baseEdges = [testEdge('start', 'check'), testEdge('check', 'approve', 'true')];

describe('validateWorkflow', () => {
  it('lists errors before warnings and counts each', () => {
    const island = testNode('island', 'delay');
    const result = validateWorkflow(
      testWorkflow([startNode, checkNode, approveNode, island], baseEdges),
    );

    expect(result.issues.map((issue) => issue.code)).toEqual([
      'DISCONNECTED_NODE',
      'MISSING_BRANCH',
    ]);
    expect(result).toMatchObject({ errorCount: 1, warningCount: 1 });
  });

  it('indexes issues by the nodes and edges they affect', () => {
    const result = validateWorkflow(
      testWorkflow(
        [startNode, checkNode, approveNode],
        [...baseEdges, testEdge('approve', 'check')],
      ),
    );
    const [cycle] = result.issues.filter((issue) => issue.code === 'CYCLE_DETECTED');

    expect(result.byNodeId.get('approve')).toEqual([cycle]);
    expect(result.byEdgeId.get('approve->check')).toEqual([cycle]);
    expect(result.byEdgeId.get('start->check')).toBeUndefined();
  });

  it('reports a loop of three steps by name (AC-3a)', () => {
    const loop = testWorkflow(
      [startNode, testNode('A', 'delay'), testNode('B', 'delay'), testNode('C', 'delay')],
      [testEdge('start', 'A'), testEdge('A', 'B'), testEdge('B', 'C'), testEdge('C', 'A')],
    );

    expect(validateWorkflow(loop).issues).toEqual([
      expect.objectContaining({
        code: 'CYCLE_DETECTED',
        message: expect.stringContaining("'A', 'B' and 'C' form a loop") as unknown,
      }),
    ]);
  });

  it('reports a newly dropped node that is not connected yet (AC-3b)', () => {
    const withDropped = testWorkflow(
      [startNode, checkNode, approveNode, testNode('dropped', 'delay')],
      baseEdges,
    );

    expect(validateWorkflow(withDropped).byNodeId.get('dropped')).toEqual([
      expect.objectContaining({ code: 'DISCONNECTED_NODE', severity: 'error' }),
    ]);
  });
});
