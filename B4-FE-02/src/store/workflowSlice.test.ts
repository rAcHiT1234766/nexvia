/**
 * @jest-environment jsdom
 */

import { testEdge, testNode, testWorkflow } from '@/domain/testing/testWorkflow';

import { useWorkflowStore } from './useWorkflowStore';

const store = () => useWorkflowStore.getState();
const nodeNamed = (name: string) => store().nodes.find((node) => node.data.name === name);

beforeEach(() => {
  useWorkflowStore.setState(useWorkflowStore.getInitialState(), true);
});

describe('addNode', () => {
  it('places a node with its default config and makes it the only selected node', () => {
    store().addNode('trigger', { x: 0, y: 0 });
    store().addNode('delay', { x: 300, y: 40 });

    const [trigger, delay] = store().nodes;
    expect(trigger?.selected).toBe(false);
    expect(delay).toMatchObject({
      type: 'delay',
      position: { x: 300, y: 40 },
      selected: true,
      data: { kind: 'delay', name: 'Delay', config: { mode: 'duration', amount: 1 } },
    });
  });

  it('numbers repeated names so nodes can be told apart', () => {
    store().addNode('action', { x: 0, y: 0 });
    store().addNode('action', { x: 0, y: 100 });
    store().addNode('action', { x: 0, y: 200 });

    expect(store().nodes.map((node) => node.data.name)).toEqual(['Action', 'Action 2', 'Action 3']);
  });
});

describe('duplicateSelectedNodes', () => {
  it('copies the selected nodes next to the originals and selects the copies', () => {
    store().addNode('trigger', { x: 0, y: 0 });
    store().addNode('action', { x: 200, y: 0 });

    store().duplicateSelectedNodes();

    const original = nodeNamed('Action');
    const copy = nodeNamed('Action 2');
    expect(store().nodes).toHaveLength(3);
    expect(original?.selected).toBe(false);
    expect(copy).toMatchObject({ position: { x: 240, y: 40 }, selected: true });
    expect(copy?.id).not.toBe(original?.id);
    expect(copy?.data.config).toEqual(original?.data.config);
  });

  it('does nothing when no node is selected', () => {
    store().addNode('trigger', { x: 0, y: 0 });
    store().onNodesChange([{ type: 'select', id: store().nodes[0]?.id ?? '', selected: false }]);

    store().duplicateSelectedNodes();

    expect(store().nodes).toHaveLength(1);
  });
});

describe('updateNodeData', () => {
  it('replaces the details and settings of one node, leaving the others untouched', () => {
    store().addNode('delay', { x: 0, y: 0 });
    store().addNode('trigger', { x: 300, y: 0 });
    const [delay, trigger] = store().nodes;
    if (delay?.data.kind !== 'delay') {
      throw new Error('Expected the first node to be a delay');
    }

    store().updateNodeData(delay.id, {
      ...delay.data,
      name: 'Wait for payment',
      config: { ...delay.data.config, amount: 3, unit: 'days' },
    });

    expect(store().nodes[0]?.data).toMatchObject({
      name: 'Wait for payment',
      config: { mode: 'duration', amount: 3, unit: 'days' },
    });
    expect(store().nodes[1]).toBe(trigger);
  });
});

describe('onConnect', () => {
  it('adds an edge from the chosen output and ignores connections the rules reject', () => {
    store().addNode('trigger', { x: 0, y: 0 });
    store().addNode('action', { x: 200, y: 0 });
    const [triggerId, actionId] = store().nodes.map((node) => node.id);
    const connect = (source = '', target = '') =>
      store().onConnect({ source, target, sourceHandle: 'out', targetHandle: null });

    connect(triggerId, actionId);
    connect(actionId, actionId);
    connect(actionId, triggerId);
    connect(triggerId, actionId);

    expect(store().edges).toEqual([
      expect.objectContaining({ source: triggerId, target: actionId, sourceHandle: 'out' }),
    ]);
  });
});

describe('setNextStep', () => {
  const edgeTargets = () => store().edges.map((edge) => `${edge.sourceHandle}->${edge.target}`);

  beforeEach(() => {
    const nodes = [
      testNode('check', 'condition'),
      testNode('send', 'action'),
      testNode('wait', 'delay'),
      testNode('start', 'trigger'),
    ];
    store().loadWorkflow(testWorkflow(nodes, [testEdge('check', 'send', 'true')]));
  });

  it("replaces the output's current step, leaving the other outputs alone", () => {
    store().setNextStep('check', 'false', 'send');
    store().setNextStep('check', 'true', 'wait');

    expect(edgeTargets()).toEqual(['false->send', 'true->wait']);
  });

  it('ends the path when no step is chosen', () => {
    store().setNextStep('check', 'true', null);

    expect(store().edges).toEqual([]);
  });

  it('ignores steps the connection rules reject', () => {
    store().setNextStep('check', 'true', 'start');
    store().setNextStep('check', 'true', 'check');

    expect(edgeTargets()).toEqual(['true->send']);
  });
});

describe('selectNodes', () => {
  it('selects exactly the given nodes and clears any selected edge', () => {
    const nodes = [
      testNode('start', 'trigger'),
      testNode('send', 'action'),
      testNode('wait', 'delay'),
    ];
    store().loadWorkflow(testWorkflow(nodes, [testEdge('start', 'send')]));
    useWorkflowStore.setState({
      edges: store().edges.map((edge) => ({ ...edge, selected: true })),
    });

    store().selectNodes(['start', 'send']);

    const selectedIds = (items: { id: string; selected?: boolean }[]) =>
      items.filter((item) => item.selected).map((item) => item.id);
    expect(selectedIds(store().nodes)).toEqual(['start', 'send']);
    expect(selectedIds(store().edges)).toEqual([]);
  });
});
