import type { ActionConfig } from '../nodes/action';
import { testEdge, testNode, testWorkflow } from '../testing/testWorkflow';

import { MAX_STEPS, simulateWorkflow } from './simulateWorkflow';

const START = Date.parse('2026-11-21T09:00:00.000Z');
const HOUR = 3_600_000;
const DAY = 24 * HOUR;

const largeOrder = { order: { id: 'ORD-7', total: 15000 } };
const smallOrder = { order: { id: 'ORD-8', total: 5000 } };

const shipment: ActionConfig['http'] = {
  method: 'POST',
  url: 'https://warehouse.example.com/shipments',
  headers: [{ key: 'X-Order', value: '{{trigger.order.id}}' }],
  query: [{ key: 'priority', value: 'high' }],
  body: '{ "total": {{trigger.order.total}} }',
};

// start -> check -(yes)-> approve -> wait -> ship
//               -(no)---------------------> ship
function orderWorkflow({ approveStatus = 202 } = {}) {
  const nodes = [
    testNode('start', 'trigger', { triggerType: 'webhook', eventName: 'orders/created' }),
    testNode('check', 'condition', {
      rules: [{ id: 'r1', field: 'trigger.order.total', operator: 'greater_than', value: '10000' }],
    }),
    testNode('approve', 'action', {
      actionType: 'send_email',
      email: {
        to: 'manager@example.com',
        subject: 'Approve {{trigger.order.id}}',
        body: 'Total: {{trigger.order.total}}',
      },
      mockResponse: { status: approveStatus, body: '{ "messageId": "msg_1" }' },
    }),
    testNode('wait', 'delay', { amount: 2, unit: 'days' }),
    testNode('ship', 'action', {
      http: shipment,
      mockResponse: { status: 201, body: '{ "trackingNumber": "TRK-1" }' },
    }),
  ];
  const edges = [
    testEdge('start', 'check'),
    testEdge('check', 'approve', 'true'),
    testEdge('check', 'ship', 'false'),
    testEdge('approve', 'wait'),
    testEdge('wait', 'ship'),
  ];
  return testWorkflow(nodes, edges);
}

const simulate = (workflow = orderWorkflow(), event: unknown = largeOrder) =>
  simulateWorkflow(workflow, event, START);

const visitedIds = (event: unknown) => simulate(orderWorkflow(), event).steps.map((s) => s.nodeId);

describe('simulateWorkflow', () => {
  it('takes the Yes branch for a large order and the No branch for a small one', () => {
    expect(visitedIds(largeOrder)).toEqual(['start', 'check', 'approve', 'wait', 'ship']);
    expect(visitedIds(smallOrder)).toEqual(['start', 'check', 'ship']);

    const small = simulate(orderWorkflow(), smallOrder);
    expect(small.status).toBe('completed');
    expect(small.skippedNodeIds).toEqual(['approve', 'wait']);
  });

  it('explains which branch a condition took and why', () => {
    const [, largeCheck] = simulate().steps;
    const [, smallCheck] = simulate(orderWorkflow(), smallOrder).steps;

    expect(largeCheck).toMatchObject({
      branch: 'true',
      explanation: 'trigger.order.total (15000) is greater than 10000 → Yes',
      traversedEdgeId: 'check->approve',
    });
    expect(smallCheck).toMatchObject({
      branch: 'false',
      explanation: 'trigger.order.total (5000) is greater than 10000 → No',
      traversedEdgeId: 'check->ship',
    });
  });

  it('lists every rule when a condition has several', () => {
    const check = testNode('check', 'condition', {
      match: 'any',
      rules: [
        { id: 'r1', field: 'trigger.order.total', operator: 'greater_than', value: '10000' },
        { id: 'r2', field: 'trigger.order.tier', operator: 'equals', value: 'gold' },
      ],
    });
    const workflow = testWorkflow(
      [testNode('start', 'trigger'), check],
      [testEdge('start', 'check')],
    );

    expect(simulate(workflow, smallOrder).steps[1]?.explanation).toBe(
      [
        'trigger.order.total (5000) is greater than 10000: false',
        'trigger.order.tier (no value) equals "gold": false',
        'No rule is true → No',
      ].join('\n'),
    );
  });

  it('grows the context one step at a time', () => {
    const { steps, finalContext } = simulate();

    expect(steps[0]?.input).toEqual({ trigger: largeOrder, steps: {} });
    expect(steps.map((step) => Object.keys(step.input.steps))).toEqual([
      [],
      [],
      [],
      ['approve'],
      ['approve', 'wait'],
    ]);
    expect(finalContext.steps).toEqual({
      approve: { status: 202, body: { messageId: 'msg_1' } },
      wait: { resumedAt: '2026-11-23T09:00:00.000Z' },
      ship: { status: 201, body: { trackingNumber: 'TRK-1' } },
    });
  });

  it('fills in the templates of what each action would send', () => {
    const steps = simulate().steps;

    expect(steps[2]?.resolvedParams).toEqual({
      to: 'manager@example.com',
      subject: 'Approve ORD-7',
      body: 'Total: 15000',
    });
    expect(steps[4]?.resolvedParams).toEqual({
      method: 'POST',
      url: 'https://warehouse.example.com/shipments?priority=high',
      headers: { 'X-Order': 'ORD-7' },
      body: { total: 15000 },
    });
    expect(steps[4]?.logs).toEqual([
      'POST https://warehouse.example.com/shipments?priority=high: mock response 201',
    ]);
  });

  it('points out values the run does not have', () => {
    const [, , approve] = simulate(orderWorkflow(), { order: { total: 20000 } }).steps;

    expect(approve?.logs).toContain("There's no value at trigger.order.id in this run.");
    expect(approve?.resolvedParams).toMatchObject({ subject: 'Approve ' });
  });

  it('stops at an action whose mock response is an error', () => {
    const run = simulate(orderWorkflow({ approveStatus: 503 }));
    const lastStep = run.steps.at(-1);

    expect(run.status).toBe('failed');
    expect(lastStep).toMatchObject({
      nodeId: 'approve',
      status: 'failed',
      error: 'The mock response has status 503, so the step failed.',
      traversedEdgeId: undefined,
    });
    expect(run.skippedNodeIds).toEqual(['wait', 'ship']);
    expect(run.finalContext.steps).toEqual({});
  });

  it('moves a virtual clock for delays instead of waiting', () => {
    const { steps, totalSimulatedMs } = simulate();

    expect(steps.map((step) => step.startedAtMs)).toEqual([0, 0, 0, 0, 2 * DAY]);
    expect(totalSimulatedMs).toBe(2 * DAY);
    expect(steps[3]?.logs).toEqual(['Waited 2 days, until 2026-11-23T09:00:00.000Z.']);
  });

  it('waits until a date, or carries on when the date has passed', () => {
    const runUntil = (until: string) =>
      simulate(
        testWorkflow(
          [testNode('start', 'trigger'), testNode('wait', 'delay', { mode: 'until', until })],
          [testEdge('start', 'wait')],
        ),
      );

    const later = runUntil('2026-11-21T12:30:00.000Z');
    expect(later.totalSimulatedMs).toBe(3.5 * HOUR);
    expect(later.steps[1]?.logs).toEqual([
      'Waited 3 hours 30 minutes, until 2026-11-21T12:30:00.000Z.',
    ]);

    const passed = runUntil('2026-11-20T09:00:00.000Z');
    expect(passed.totalSimulatedMs).toBe(0);
    expect(passed.steps[1]?.output).toEqual({ resumedAt: '2026-11-21T09:00:00.000Z' });
  });

  it('passes the event on from the trigger and says what started the run', () => {
    expect(simulate().steps[0]).toMatchObject({
      output: largeOrder,
      logs: ['Received a call to the webhook orders/created.'],
    });
  });

  it('stops a workflow that loops after the step limit', () => {
    const workflow = testWorkflow(
      [testNode('start', 'trigger'), testNode('a', 'delay'), testNode('b', 'delay')],
      [testEdge('start', 'a'), testEdge('a', 'b'), testEdge('b', 'a')],
    );
    const run = simulate(workflow);

    expect(run.status).toBe('step_limit_reached');
    expect(run.steps).toHaveLength(MAX_STEPS);
  });

  it('has no steps when there is no trigger', () => {
    expect(simulate(testWorkflow([testNode('wait', 'delay')]))).toEqual({
      status: 'completed',
      steps: [],
      skippedNodeIds: ['wait'],
      finalContext: { trigger: largeOrder, steps: {} },
      totalSimulatedMs: 0,
    });
  });
});
