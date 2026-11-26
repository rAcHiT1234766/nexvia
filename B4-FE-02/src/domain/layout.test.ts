import { sampleWorkflows } from '@/samples';

import { layoutWorkflow, placeNodes, type Size } from './layout';
import { generateLargeWorkflow } from './testing/largeWorkflow';
import { testEdge, testNode, testWorkflow } from './testing/testWorkflow';
import type { Position, Workflow } from './types';

const noSizes = new Map<string, Size>();
// The size layoutWorkflow assumes for nodes that haven't been measured, plus the gaps.
const DEFAULT_WIDTH = 240;
const DEFAULT_HEIGHT = 80;
const COLUMN_STEP = DEFAULT_WIDTH + 80;
const ROW_GAP = 48;

function positionOf(positions: Map<string, Position>, nodeId: string): Position {
  const position = positions.get(nodeId);
  if (!position) {
    throw new Error(`No position for ${nodeId}`);
  }
  return position;
}

function layOut(workflow: Workflow, sizes = noSizes) {
  const positions = layoutWorkflow(workflow, sizes);
  return (nodeId: string) => positionOf(positions, nodeId);
}

// Trigger → condition, whose Yes and No paths both lead on to `merge`.
const branchingWorkflow = testWorkflow(
  [
    testNode('trigger', 'trigger'),
    testNode('check', 'condition'),
    testNode('yes', 'action'),
    testNode('no', 'action'),
    testNode('merge', 'delay'),
  ],
  [
    testEdge('trigger', 'check'),
    testEdge('check', 'yes', 'true'),
    testEdge('check', 'no', 'false'),
    testEdge('yes', 'merge'),
    testEdge('no', 'merge'),
  ],
);

it('lines a chain up from left to right', () => {
  const position = layOut(
    testWorkflow(
      [testNode('trigger', 'trigger'), testNode('send', 'action'), testNode('wait', 'delay')],
      [testEdge('trigger', 'send'), testEdge('send', 'wait')],
    ),
  );

  expect(['trigger', 'send', 'wait'].map(position)).toEqual([
    { x: 0, y: 0 },
    { x: COLUMN_STEP, y: 0 },
    { x: COLUMN_STEP * 2, y: 0 },
  ]);
});

it("keeps a condition's Yes path level with it and puts the No path below", () => {
  const position = layOut(branchingWorkflow);

  expect(position('yes')).toEqual({ x: COLUMN_STEP * 2, y: position('check').y });
  expect(position('no')).toEqual({
    x: COLUMN_STEP * 2,
    y: position('yes').y + DEFAULT_HEIGHT + ROW_GAP,
  });
});

it("puts an action's failure path below its usual next step, however they were drawn", () => {
  const position = layOut(
    testWorkflow(
      [
        testNode('trigger', 'trigger'),
        testNode('ship', 'action'),
        testNode('alert', 'action'),
        testNode('done', 'delay'),
      ],
      [testEdge('trigger', 'ship'), testEdge('ship', 'alert', 'failure'), testEdge('ship', 'done')],
    ),
  );

  expect(position('done')).toEqual({ x: COLUMN_STEP * 2, y: position('ship').y });
  expect(position('alert')).toEqual({
    x: COLUMN_STEP * 2,
    y: position('done').y + DEFAULT_HEIGHT + ROW_GAP,
  });
});

it('centres a step between the paths that lead to it', () => {
  const position = layOut(branchingWorkflow);

  expect(position('merge')).toEqual({
    x: COLUMN_STEP * 3,
    y: (position('yes').y + position('no').y) / 2,
  });
});

it('puts a step after the longest path that leads to it', () => {
  const position = layOut({
    ...branchingWorkflow,
    edges: branchingWorkflow.edges.map((edge) =>
      edge.sourceHandle === 'false' ? testEdge('check', 'merge', 'false') : edge,
    ),
  });

  expect(position('merge').x).toBe(COLUMN_STEP * 3);
});

it('uses the size of each step', () => {
  const sizes = new Map([
    ['check', { width: 400, height: 120 }],
    ['yes', { width: 240, height: 200 }],
  ]);
  const position = layOut(branchingWorkflow, sizes);

  expect(position('yes').x).toBe(COLUMN_STEP + 400 + 80);
  expect(position('no').y).toBe(position('yes').y + 200 + ROW_GAP);
});

it('places steps that nothing leads to below the trigger', () => {
  const position = layOut(
    testWorkflow(
      [testNode('trigger', 'trigger'), testNode('send', 'action'), testNode('lonely', 'delay')],
      [testEdge('trigger', 'send')],
    ),
  );

  expect(position('lonely')).toEqual({ x: 0, y: DEFAULT_HEIGHT + ROW_GAP });
});

it('still lays out a workflow with a loop, ignoring the edge that closes it', () => {
  const position = layOut(
    testWorkflow(
      [testNode('trigger', 'trigger'), testNode('first', 'action'), testNode('second', 'action')],
      [testEdge('trigger', 'first'), testEdge('first', 'second'), testEdge('second', 'first')],
    ),
  );

  expect(position('first').x).toBe(COLUMN_STEP);
  expect(position('second').x).toBe(COLUMN_STEP * 2);
});

const overlaps = (first: Position, second: Position) =>
  Math.abs(first.x - second.x) < DEFAULT_WIDTH && Math.abs(first.y - second.y) < DEFAULT_HEIGHT;

describe.each(
  [...sampleWorkflows, generateLargeWorkflow(200)].map((workflow) => [workflow.name, workflow]),
)('%s', (_name, workflow) => {
  const positions = layoutWorkflow(workflow, noSizes);
  const position = (nodeId: string) => positionOf(positions, nodeId);

  it('has no overlapping steps', () => {
    const all = [...positions.values()];
    const overlapping = all.filter((first, index) =>
      all.slice(index + 1).some((second) => overlaps(first, second)),
    );
    expect(overlapping).toEqual([]);
  });

  it('has every connection pointing right', () => {
    const leftward = workflow.edges.filter(
      (edge) => position(edge.source).x >= position(edge.target).x,
    );
    expect(leftward).toEqual([]);
  });

  it('gives the same layout whatever order the steps and connections are in', () => {
    const reordered = { nodes: workflow.nodes.toReversed(), edges: workflow.edges.toReversed() };
    expect(layoutWorkflow(reordered, noSizes)).toEqual(positions);
  });
});

it('keeps the positions an import gives and lays out only the steps without one', () => {
  const workflow = branchingWorkflow;
  const given = { x: 900, y: -40 };
  const tidy = layOut(workflow);

  const placed = placeNodes(workflow, (nodeId) => (nodeId === 'merge' ? given : undefined));

  expect(placed.map((node) => [node.id, node.position])).toEqual([
    ['trigger', tidy('trigger')],
    ['check', tidy('check')],
    ['yes', tidy('yes')],
    ['no', tidy('no')],
    ['merge', given],
  ]);
});
