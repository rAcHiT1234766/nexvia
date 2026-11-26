import {
  buildGraph,
  findAncestors,
  findCycles,
  findReachable,
  findTrigger,
  findUpstream,
} from './graph';
import { testEdge, testNode, testWorkflow } from './testing/testWorkflow';

// start -> check -(yes)-> approve -> pay
//               -(no)--------------^
const approvalGraph = buildGraph(
  testWorkflow(
    [
      testNode('start', 'trigger'),
      testNode('check', 'condition'),
      testNode('approve', 'action'),
      testNode('pay', 'action'),
    ],
    [
      testEdge('start', 'check'),
      testEdge('check', 'approve', 'true'),
      testEdge('check', 'pay', 'false'),
      testEdge('approve', 'pay'),
    ],
  ),
);

function chainGraph(ids: string[], edges: [source: string, target: string][]) {
  return buildGraph(
    testWorkflow(
      ids.map((id) => testNode(id, 'action')),
      edges.map(([source, target]) => testEdge(source, target)),
    ),
  );
}

describe('findTrigger', () => {
  it('finds the trigger wherever it is in the list', () => {
    const nodes = [testNode('check', 'condition'), testNode('start', 'trigger')];

    expect(findTrigger(nodes)?.id).toBe('start');
  });

  it('finds nothing in a workflow without a trigger', () => {
    expect(findTrigger([testNode('pay', 'action')])).toBeUndefined();
  });
});

describe('findAncestors', () => {
  it('collects every node upstream of a node, across branches that join', () => {
    expect(findAncestors(approvalGraph, 'pay')).toEqual(new Set(['start', 'check', 'approve']));
  });

  it('leaves out downstream and sibling nodes', () => {
    expect(findAncestors(approvalGraph, 'approve')).toEqual(new Set(['start', 'check']));
  });

  it('returns nothing for the trigger or an unknown node', () => {
    expect(findAncestors(approvalGraph, 'start').size).toBe(0);
    expect(findAncestors(approvalGraph, 'missing').size).toBe(0);
  });

  it('terminates on cycles and counts a node in a loop as its own ancestor', () => {
    const looped = chainGraph(
      ['a', 'b'],
      [
        ['a', 'b'],
        ['b', 'a'],
      ],
    );

    expect(findAncestors(looped, 'a')).toEqual(new Set(['b', 'a']));
  });
});

describe('findReachable', () => {
  it('includes the start node and everything after it on every branch', () => {
    expect(findReachable(approvalGraph, ['start'])).toEqual(
      new Set(['start', 'check', 'approve', 'pay']),
    );
  });

  it('leaves out nodes that nothing leads to', () => {
    const graph = chainGraph(['a', 'b', 'island'], [['a', 'b']]);

    expect(findReachable(graph, ['a'])).toEqual(new Set(['a', 'b']));
  });
});

describe('findCycles', () => {
  it('finds nothing in a workflow without loops', () => {
    expect(findCycles(approvalGraph)).toEqual([]);
  });

  it('returns the nodes and edges of a simple loop in order', () => {
    const graph = chainGraph(
      ['a', 'b', 'c'],
      [
        ['a', 'b'],
        ['b', 'c'],
        ['c', 'a'],
      ],
    );

    expect(findCycles(graph)).toEqual([
      { nodeIds: ['a', 'b', 'c'], edgeIds: ['a->b', 'b->c', 'c->a'] },
    ]);
  });

  it('reports only the looping part when the loop starts later in the path', () => {
    const graph = chainGraph(
      ['start', 'b', 'c'],
      [
        ['start', 'b'],
        ['b', 'c'],
        ['c', 'b'],
      ],
    );

    expect(findCycles(graph)).toEqual([{ nodeIds: ['b', 'c'], edgeIds: ['b->c', 'c->b'] }]);
  });

  it('finds a node connected to itself', () => {
    const graph = chainGraph(['a'], [['a', 'a']]);

    expect(findCycles(graph)).toEqual([{ nodeIds: ['a'], edgeIds: ['a->a'] }]);
  });

  it('finds separate loops', () => {
    const graph = chainGraph(
      ['a', 'b', 'c', 'd'],
      [
        ['a', 'b'],
        ['b', 'a'],
        ['c', 'd'],
        ['d', 'c'],
      ],
    );

    expect(findCycles(graph).map((cycle) => cycle.nodeIds)).toEqual([
      ['a', 'b'],
      ['c', 'd'],
    ]);
  });
});

describe('findUpstream', () => {
  it('keeps only the candidates that run before the node', () => {
    expect(findUpstream(approvalGraph, 'approve', ['check', 'pay', 'start', 'missing'])).toEqual([
      'check',
      'start',
    ]);
  });

  it('finds nothing when there are no candidates', () => {
    expect(findUpstream(approvalGraph, 'pay', [])).toEqual([]);
  });
});
