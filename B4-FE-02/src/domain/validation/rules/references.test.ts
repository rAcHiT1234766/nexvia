import { testContext, testEdge, testNode } from '../../testing/testWorkflow';

import { checkReferences } from './references';

const start = testNode('start', 'trigger', {
  samplePayload: JSON.stringify({ order: { id: 'A-1', total: 0 } }),
});
const fetchOrder = testNode('fetch', 'action');

// start -> fetch -> notify, where notify's URL uses the given template.
function contextWithUrl(url: string) {
  const notify = testNode('notify', 'action', {
    http: { method: 'POST', url, headers: [], query: [], body: '' },
  });
  return testContext(
    [start, fetchOrder, notify],
    [testEdge('start', 'fetch'), testEdge('fetch', 'notify')],
  );
}

describe('checkReferences', () => {
  it('passes for trigger fields in the sample payload and steps that run earlier', () => {
    const url = 'https://api.example.com/{{trigger.order.total}}/{{steps.fetch.body.id}}';

    expect(checkReferences(contextWithUrl(url))).toEqual([]);
  });

  it('warns about trigger fields missing from the sample payload', () => {
    expect(checkReferences(contextWithUrl('https://x.io/{{trigger.order.totl}}'))).toEqual([
      {
        code: 'UNKNOWN_TRIGGER_FIELD',
        severity: 'warning',
        message:
          "'notify' uses {{trigger.order.totl}}, which isn't in the trigger's sample payload. Check the spelling, or add the field to the sample payload.",
        nodeIds: ['notify'],
        edgeIds: [],
      },
    ]);
  });

  it('reports a step that has been deleted on the step that uses it (AC-3c)', () => {
    const [issue] = checkReferences(contextWithUrl('https://x.io/{{steps.n_gone.body.id}}'));

    expect(issue).toMatchObject({
      code: 'UNKNOWN_REFERENCE',
      severity: 'error',
      message:
        "'notify' uses {{steps.n_gone.body.id}}, but that step no longer exists. Pick another variable or remove this one.",
      nodeIds: ['notify'],
    });
  });

  it('reports data from a step that only runs later', () => {
    const report = testNode('report', 'action', {
      http: {
        method: 'GET',
        url: 'https://x.io/{{steps.fetch.status}}',
        headers: [],
        query: [],
        body: '',
      },
    });
    const context = testContext(
      [start, report, fetchOrder],
      [testEdge('start', 'report'), testEdge('report', 'fetch')],
    );

    expect(checkReferences(context)).toEqual([
      expect.objectContaining({
        code: 'REFERENCE_NOT_UPSTREAM',
        message:
          "'report' uses data from 'fetch', which doesn't run before it. Pick a variable from an earlier step instead.",
      }),
    ]);
  });

  it('reports paths that are not variables at all, once per step', () => {
    const issues = checkReferences(contextWithUrl('https://x.io/{{order.id}}/{{order.id}}'));

    expect(issues).toEqual([expect.objectContaining({ code: 'UNKNOWN_REFERENCE' })]);
  });

  it('checks the data a condition rule reads', () => {
    const check = testNode('check', 'condition', {
      rules: [{ id: 'r_1', field: 'trigger.customer.tier', operator: 'equals', value: 'gold' }],
    });
    const context = testContext([start, check], [testEdge('start', 'check')]);

    expect(checkReferences(context)).toEqual([
      expect.objectContaining({ code: 'UNKNOWN_TRIGGER_FIELD', nodeIds: ['check'] }),
    ]);
  });

  it('ignores variables in the settings of action types that are not chosen', () => {
    const send = testNode('send', 'action', {
      actionType: 'send_email',
      email: { to: 'ops@example.com', subject: 'Order shipped', body: '' },
      http: { method: 'GET', url: '{{steps.n_gone.body}}', headers: [], query: [], body: '' },
    });

    expect(checkReferences(testContext([start, send], [testEdge('start', 'send')]))).toEqual([]);
  });
});
