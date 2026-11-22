import { testEdge, testNode, testWorkflow } from '../testing/testWorkflow';

import { simulateWorkflow } from './simulateWorkflow';

const START = Date.parse('2026-11-21T09:00:00.000Z');

// start -> ship -> done, and ship -(on failure)-> alert. The failure edge is listed first, so a
// successful run has to pick its main output rather than whichever edge comes first.
function shippingWorkflow(shipStatus: number) {
  return testWorkflow(
    [
      testNode('start', 'trigger'),
      testNode('ship', 'action', {
        http: { method: 'POST', url: 'https://example.com/ship', headers: [], query: [], body: '' },
        mockResponse: { status: shipStatus, body: '{ "reason": "Warehouse closed" }' },
      }),
      testNode('done', 'delay'),
      testNode('alert', 'action', {
        actionType: 'send_email',
        email: {
          to: 'ops@example.com',
          subject: 'Shipping failed: {{steps.ship.status}}',
          body: '',
        },
      }),
    ],
    [testEdge('start', 'ship'), testEdge('ship', 'alert', 'failure'), testEdge('ship', 'done')],
  );
}

const simulate = (shipStatus: number) => simulateWorkflow(shippingWorkflow(shipStatus), {}, START);

describe('a failure path', () => {
  it('takes over when the action fails, and the run carries on to the end', () => {
    const run = simulate(503);

    expect(run.status).toBe('completed');
    expect(run.steps.map((step) => step.nodeId)).toEqual(['start', 'ship', 'alert']);
    expect(run.steps[1]).toMatchObject({
      status: 'failed',
      error: 'The mock response has status 503, so the step failed.',
      branch: 'failure',
      explanation: 'The step failed, so the run took its On failure path.',
      traversedEdgeId: 'ship->alert',
    });
  });

  it("gives later steps the failed step's response", () => {
    const alert = simulate(503).steps[2];

    expect(alert?.resolvedParams).toMatchObject({ subject: 'Shipping failed: 503' });
  });

  it('is ignored when the action succeeds', () => {
    const run = simulate(201);

    expect(run.steps.map((step) => step.nodeId)).toEqual(['start', 'ship', 'done']);
    expect(run.steps[1]).toMatchObject({ status: 'completed', traversedEdgeId: 'ship->done' });
    expect(run.steps[1]?.branch).toBeUndefined();
  });
});
