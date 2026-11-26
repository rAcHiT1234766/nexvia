import { invoiceApproval } from '@/samples/invoiceApproval';

import { testEdge, testNode, testWorkflow } from '../testing/testWorkflow';
import type { Workflow } from '../types';

import { fromSpec } from './fromSpec';
import type { WorkflowSpec } from './specSchema';
import { toSpec } from './toSpec';

const EXPORTED_AT = '2026-11-21T10:15:00.000Z';

function exportSpec(workflow: Workflow): WorkflowSpec {
  const result = toSpec(workflow, EXPORTED_AT);
  if (!result.ok) {
    throw new Error(result.errors.join('\n'));
  }
  return result.spec;
}

// start -> ship -> done, and ship -(on failure)-> alert, drawn with the failure edge first.
const shipping = testWorkflow(
  [
    testNode('start', 'trigger'),
    testNode('ship', 'action', {
      http: { method: 'POST', url: 'https://example.com/ship', headers: [], query: [], body: '' },
    }),
    testNode('alert', 'action', {
      actionType: 'send_email',
      email: { to: 'ops@example.com', subject: 'Shipping failed', body: '' },
    }),
    testNode('done', 'delay'),
  ],
  [testEdge('start', 'ship'), testEdge('ship', 'alert', 'failure'), testEdge('ship', 'done')],
);
const shippingSpec = exportSpec(shipping);

it('exports a failure path as onFailure, next to the usual next', () => {
  expect(shippingSpec.nodes.find((node) => node.id === 'ship')).toMatchObject({
    next: 'done',
    onFailure: 'alert',
  });
});

it('leaves onFailure out of steps without a failure path', () => {
  const withoutFailurePaths = shippingSpec.nodes.filter((node) => node.id !== 'ship');

  expect(withoutFailurePaths.filter((node) => 'onFailure' in node)).toEqual([]);
});

it('lists the steps on a failure path after the main path', () => {
  expect(shippingSpec.nodes.map((node) => node.id)).toEqual(['start', 'ship', 'done', 'alert']);
});

it('imports onFailure as a connection from the failure output', () => {
  const result = fromSpec(shippingSpec);

  expect(result.ok && result.workflow.edges).toContainEqual(
    expect.objectContaining({ source: 'ship', target: 'alert', sourceHandle: 'failure' }),
  );
});

it('gives the same file after importing and exporting again', () => {
  const result = fromSpec(shippingSpec);

  expect(result.ok && exportSpec(result.workflow)).toEqual(shippingSpec);
});

it('still imports files written in spec 1.0.0', () => {
  const result = fromSpec({ ...exportSpec(invoiceApproval), specVersion: '1.0.0' });

  expect(result.ok).toBe(true);
});

it('explains an onFailure that points to a step that is not there', () => {
  const nodes = shippingSpec.nodes.map((node) =>
    node.id === 'ship' ? { ...node, onFailure: 'n_missing' } : node,
  );

  expect(fromSpec({ ...shippingSpec, nodes })).toEqual({
    ok: false,
    errors: ['nodes[1].onFailure: "n_missing" isn\'t one of the nodes.'],
  });
});
