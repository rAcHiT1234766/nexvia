import { canConnect, nextStepOptions } from './connections';
import { createNode } from './nodes/createNode';
import type { NodeKind, WorkflowEdge } from './types';

function buildGraph(edges: WorkflowEdge[] = []) {
  const at = { x: 0, y: 0 };
  const node = (id: string, kind: NodeKind) => ({ ...createNode(kind, id, at), id });
  return {
    nodes: [node('start', 'trigger'), node('check', 'condition'), node('notify', 'action')],
    edges,
  };
}

const edge = (source: string, sourceHandle: string, target: string): WorkflowEdge => ({
  id: `${source}-${sourceHandle}-${target}`,
  source,
  sourceHandle,
  target,
});

describe('canConnect', () => {
  it('allows connecting an output to a node that accepts input', () => {
    expect(
      canConnect(buildGraph(), { source: 'start', sourceHandle: 'out', target: 'check' }),
    ).toBe(true);
  });

  it('rejects connecting a node to itself', () => {
    expect(
      canConnect(buildGraph(), { source: 'notify', sourceHandle: 'out', target: 'notify' }),
    ).toBe(false);
  });

  it('rejects edges into a trigger', () => {
    expect(
      canConnect(buildGraph(), { source: 'notify', sourceHandle: 'out', target: 'start' }),
    ).toBe(false);
  });

  it('rejects a second edge from an output that is already connected', () => {
    const graph = buildGraph([edge('start', 'out', 'check')]);

    expect(canConnect(graph, { source: 'start', sourceHandle: 'out', target: 'check' })).toBe(
      false,
    );
    expect(canConnect(graph, { source: 'start', sourceHandle: 'out', target: 'notify' })).toBe(
      false,
    );
  });

  it('lets each condition branch take its own edge', () => {
    const graph = buildGraph([edge('check', 'true', 'notify')]);

    expect(canConnect(graph, { source: 'check', sourceHandle: 'false', target: 'notify' })).toBe(
      true,
    );
  });

  it('rejects connections without a source handle or to a missing node', () => {
    expect(canConnect(buildGraph(), { source: 'start', sourceHandle: null, target: 'check' })).toBe(
      false,
    );
    expect(canConnect(buildGraph(), { source: 'start', sourceHandle: 'out', target: 'gone' })).toBe(
      false,
    );
  });
});

describe('nextStepOptions', () => {
  const ids = (nodes: { id: string }[]) => nodes.map((node) => node.id);

  it('offers every node that takes input, except the node itself', () => {
    expect(ids(nextStepOptions(buildGraph(), 'check', 'true'))).toEqual(['notify']);
    expect(ids(nextStepOptions(buildGraph(), 'start', 'out'))).toEqual(['check', 'notify']);
  });

  it("still offers the output's current step, which a new choice replaces", () => {
    const graph = buildGraph([edge('start', 'out', 'check')]);

    expect(ids(nextStepOptions(graph, 'start', 'out'))).toEqual(['check', 'notify']);
  });
});
