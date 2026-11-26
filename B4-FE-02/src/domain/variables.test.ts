import { actionDefinition } from './nodes/action';
import { createNode } from './nodes/createNode';
import { triggerDefinition } from './nodes/trigger';
import type { Workflow, WorkflowNode } from './types';
import { listAvailableVariables } from './variables';

const position = { x: 0, y: 0 };

function trigger(id: string, samplePayload: string): WorkflowNode {
  const config = { ...triggerDefinition.createDefaultConfig(), samplePayload };
  return { id, kind: 'trigger', name: 'Invoice received', position, config };
}

function action(id: string, name: string, mockBody: string): WorkflowNode {
  const defaults = actionDefinition.createDefaultConfig();
  const config = { ...defaults, mockResponse: { status: 200, body: mockBody } };
  return { id, kind: 'action', name, position, config };
}

function edge(source: string, target: string, sourceHandle = 'out') {
  return { id: `${source}-${target}`, source, target, sourceHandle };
}

// start -> check -(yes)-> approve -> pay
//               -(no)--> wait ----> notify
const workflow: Pick<Workflow, 'nodes' | 'edges'> = {
  nodes: [
    trigger('start', '{"invoice": {"id": "INV-1", "amount": 15000}}'),
    { ...createNode('condition', 'Over 10,000?', position), id: 'check' },
    action('approve', 'Ask for approval', '{"approvalId": "AP-7"}'),
    action('pay', 'Pay invoice', '{"transferId": "TR-1"}'),
    { ...createNode('delay', 'Wait a day', position), id: 'wait' },
    action('notify', 'Notify supplier', '{}'),
  ],
  edges: [
    edge('start', 'check'),
    edge('check', 'approve', 'true'),
    edge('approve', 'pay'),
    edge('check', 'wait', 'false'),
    edge('wait', 'notify'),
  ],
};

const pathsAt = (nodeId: string) =>
  listAvailableVariables(workflow, nodeId).flatMap((group) =>
    group.variables.map((variable) => variable.path),
  );

describe('listAvailableVariables', () => {
  it('offers the trigger fields to an action after a condition, but nothing downstream', () => {
    expect(pathsAt('approve')).toEqual([
      'trigger.invoice',
      'trigger.invoice.id',
      'trigger.invoice.amount',
    ]);
  });

  it('adds the status and parsed body of upstream actions', () => {
    expect(pathsAt('pay')).toEqual([
      'trigger.invoice',
      'trigger.invoice.id',
      'trigger.invoice.amount',
      'steps.approve.status',
      'steps.approve.body',
      'steps.approve.body.approvalId',
    ]);
  });

  it('leaves out nodes on the other branch', () => {
    expect(pathsAt('notify')).toEqual([
      'trigger.invoice',
      'trigger.invoice.id',
      'trigger.invoice.amount',
      'steps.wait.resumedAt',
    ]);
  });

  it('groups variables under the node they come from, by name', () => {
    expect(listAvailableVariables(workflow, 'pay').map((group) => group.nodeName)).toEqual([
      'Invoice received',
      'Ask for approval',
    ]);
    expect(listAvailableVariables(workflow, 'pay')[1]?.variables[2]).toEqual({
      path: 'steps.approve.body.approvalId',
      label: 'body.approvalId',
    });
  });

  it('still offers the trigger fields to a node that is not connected yet', () => {
    const withLooseNode = {
      ...workflow,
      nodes: [...workflow.nodes, action('loose', 'Loose', '{}')],
    };

    expect(listAvailableVariables(withLooseNode, 'loose').map((group) => group.nodeId)).toEqual([
      'start',
    ]);
  });

  it('offers no trigger fields while the sample payload is invalid', () => {
    const broken = {
      ...workflow,
      nodes: [trigger('start', '{"invoice": '), ...workflow.nodes.slice(1)],
    };

    expect(listAvailableVariables(broken, 'approve')).toEqual([]);
  });
});
