/**
 * @jest-environment jsdom
 */

import { invoiceApproval } from '@/samples/invoiceApproval';
import { orderFulfilment } from '@/samples/orderFulfilment';

import { useWorkflowStore } from './useWorkflowStore';

const store = () => useWorkflowStore.getState();
const testCases = () => store().testCasesByWorkflowId[store().meta.id] ?? [];
const summaries = () => testCases().map(({ name, event }) => ({ name, event }));

beforeEach(() => {
  useWorkflowStore.setState(useWorkflowStore.getInitialState(), true);
  store().loadWorkflow(invoiceApproval);
});

describe('the test cases slice', () => {
  it('saves named mock events in the order they were added', () => {
    store().saveTestCase('  Large invoice ', '{ "invoice": { "amount": 20000 } }');
    store().saveTestCase('Small invoice', '{ "invoice": { "amount": 50 } }');

    expect(summaries()).toEqual([
      { name: 'Large invoice', event: '{ "invoice": { "amount": 20000 } }' },
      { name: 'Small invoice', event: '{ "invoice": { "amount": 50 } }' },
    ]);
  });

  it('updates the event when saving under a name that is already used', () => {
    store().saveTestCase('Large invoice', '{}');
    const [saved] = testCases();

    store().saveTestCase('Large invoice', '{ "invoice": { "amount": 30000 } }');

    expect(testCases()).toEqual([{ ...saved, event: '{ "invoice": { "amount": 30000 } }' }]);
  });

  it('saves the result a test case expects, and keeps it when the event is replaced', () => {
    store().saveTestCase('Large invoice', '{}');
    store().saveTestCase('Small invoice', '{}');
    const [large, small] = testCases();
    const expected = { nodeId: 'n_archive_invoice', status: 'completed' } as const;

    store().expectResult(large?.id ?? '', expected);
    store().saveTestCase('Large invoice', '{ "invoice": { "amount": 30000 } }');

    expect(testCases()).toEqual([
      { ...large, event: '{ "invoice": { "amount": 30000 } }', expected },
      small,
    ]);
  });

  it('deletes a test case', () => {
    store().saveTestCase('Large invoice', '{}');
    store().saveTestCase('Small invoice', '{}');

    store().deleteTestCase(testCases()[0]?.id ?? '');

    expect(summaries()).toEqual([{ name: 'Small invoice', event: '{}' }]);
  });

  it("keeps each workflow's test cases apart", () => {
    store().saveTestCase('Large invoice', '{}');

    store().loadWorkflow(orderFulfilment);
    expect(testCases()).toEqual([]);

    store().loadWorkflow(invoiceApproval);
    expect(summaries()).toEqual([{ name: 'Large invoice', event: '{}' }]);
  });
});
