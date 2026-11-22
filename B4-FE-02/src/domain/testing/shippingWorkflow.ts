import type { Workflow } from '../types';

import { testEdge, testNode, testWorkflow } from './testWorkflow';

// start -> check: is the total over `limit`? Yes -> ship -> done, and ship's failure path leads
// to alert. No -> archive. A run can end at done, alert or archive.
export function shippingWorkflow({ limit = '100', shipStatus = 201 } = {}): Workflow {
  return testWorkflow(
    [
      testNode('start', 'trigger'),
      testNode('check', 'condition', {
        rules: [{ id: 'r1', field: 'trigger.total', operator: 'greater_than', value: limit }],
      }),
      testNode('ship', 'action', { mockResponse: { status: shipStatus, body: '{}' } }),
      testNode('done', 'delay'),
      testNode('alert', 'delay'),
      testNode('archive', 'delay'),
    ],
    [
      testEdge('start', 'check'),
      testEdge('check', 'ship', 'true'),
      testEdge('check', 'archive', 'false'),
      testEdge('ship', 'done'),
      testEdge('ship', 'alert', 'failure'),
    ],
  );
}
