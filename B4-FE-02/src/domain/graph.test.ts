import { buildGraph, findAncestors } from './graph';
import { createNode } from './nodes/createNode';
import type { NodeKind, Workflow } from './types';

function buildWorkflow(
  nodes: [id: string, kind: NodeKind][],
  edges: [source: string, target: string, handle?: string][],
): Pick<Workflow, 'nodes' | 'edges'> {
  return {
    nodes: nodes.map(([id, kind]) => ({ ...createNode(kind, id, { x: 0, y: 0 }), id })),
    edges: edges.map(([source, target, sourceHandle = 'out']) => ({
      id: `${source}->${target}`,
      source,
      target,
      sourceHandle,
    })),
  };
}

describe('findAncestors', () => {
  // start -> check -(yes)-> approve -> pay
  //               -(no)--------------^
  const workflow = buildWorkflow(
    [
      ['start', 'trigger'],
      ['check', 'condition'],
      ['approve', 'action'],
      ['pay', 'action'],
    ],
    [
      ['start', 'check'],
      ['check', 'approve', 'true'],
      ['check', 'pay', 'false'],
      ['approve', 'pay'],
    ],
  );
  const graph = buildGraph(workflow);

  it('collects every node upstream of a node, across branches that join', () => {
    expect(findAncestors(graph, 'pay')).toEqual(new Set(['start', 'check', 'approve']));
  });

  it('leaves out downstream and sibling nodes', () => {
    expect(findAncestors(graph, 'approve')).toEqual(new Set(['start', 'check']));
  });

  it('returns nothing for the trigger or an unknown node', () => {
    expect(findAncestors(graph, 'start').size).toBe(0);
    expect(findAncestors(graph, 'missing').size).toBe(0);
  });

  it('terminates on cycles and counts a node in a loop as its own ancestor', () => {
    const looped = buildGraph(
      buildWorkflow(
        [
          ['a', 'action'],
          ['b', 'action'],
        ],
        [
          ['a', 'b'],
          ['b', 'a'],
        ],
      ),
    );

    expect(findAncestors(looped, 'a')).toEqual(new Set(['b', 'a']));
  });
});
