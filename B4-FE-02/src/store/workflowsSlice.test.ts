/**
 * @jest-environment jsdom
 */

import { invoiceApproval } from '@/samples/invoiceApproval';
import { orderFulfilment } from '@/samples/orderFulfilment';

import { useWorkflowStore } from './useWorkflowStore';
import { toWorkflow } from './workflowMapping';

const store = () => useWorkflowStore.getState();
// The open workflow first, then the others, most recently open first.
const listedNames = () => [store().meta.name, ...store().otherWorkflows.map(({ name }) => name)];

beforeEach(() => {
  jest.useFakeTimers();
  useWorkflowStore.setState(useWorkflowStore.getInitialState(), true);
  store().loadWorkflow(invoiceApproval);
});

afterEach(() => {
  jest.useRealTimers();
});

describe('createWorkflow', () => {
  it('keeps the open draft, edits included, and opens a blank workflow', () => {
    store().updateWorkflowMeta({ name: 'Invoice sign-off' });

    store().createWorkflow();

    expect(listedNames()).toEqual(['Untitled workflow', 'Invoice sign-off']);
    expect(store().nodes).toEqual([]);
    expect(store().otherWorkflows[0]).toEqual({ ...invoiceApproval, name: 'Invoice sign-off' });
  });

  it("doesn't keep a blank workflow unless it has versions", () => {
    store().createWorkflow();
    store().createWorkflow();
    expect(listedNames()).toEqual(['Untitled workflow', 'Invoice approval']);

    // Emptied after a version was saved, so there's history worth coming back to.
    store().addNode('trigger', { x: 0, y: 0 });
    store().saveVersion();
    store().onNodesChange(store().nodes.map(({ id }) => ({ type: 'remove', id })));
    store().createWorkflow();
    expect(listedNames()).toEqual(['Untitled workflow 2', 'Untitled workflow', 'Invoice approval']);
  });

  it('copies a sample under a new id, numbering its name when it is taken', () => {
    store().createWorkflow(invoiceApproval);

    expect(listedNames()).toEqual(['Invoice approval 2', 'Invoice approval']);
    expect(store().meta.id).not.toBe(invoiceApproval.id);
    expect(store().nodes).toHaveLength(invoiceApproval.nodes.length);
  });
});

describe('openWorkflow', () => {
  it("brings back another workflow's draft, versions and test cases, and clears undo", () => {
    store().saveVersion('First draft');
    store().saveTestCase('Large invoice', '{}');
    store().addWorkflow(orderFulfilment);
    store().addNode('delay', { x: 0, y: 0 });
    jest.runAllTimers();

    store().openWorkflow(invoiceApproval.id);

    expect(toWorkflow(store())).toEqual(invoiceApproval);
    expect(store().versionsByWorkflowId[invoiceApproval.id]).toHaveLength(1);
    expect(store().testCasesByWorkflowId[invoiceApproval.id]).toHaveLength(1);
    expect(store().past).toEqual([]);
    expect(store().otherWorkflows[0]?.nodes).toHaveLength(orderFulfilment.nodes.length + 1);
  });

  it('ignores an id that is not in the list', () => {
    store().openWorkflow('wf_missing');

    expect(listedNames()).toEqual(['Invoice approval']);
  });
});

describe('addWorkflow', () => {
  it('keeps imported workflows as they are', () => {
    store().addWorkflow({ ...orderFulfilment, name: 'Invoice approval' });

    expect(store().meta.id).toBe(orderFulfilment.id);
    expect(listedNames()).toEqual(['Invoice approval', 'Invoice approval']);
  });

  it('replaces the draft of a workflow that is already in the list', () => {
    store().addWorkflow(orderFulfilment);
    store().addWorkflow({ ...invoiceApproval, name: 'Imported again' });
    expect(listedNames()).toEqual(['Imported again', 'Order fulfilment']);

    store().addWorkflow({ ...invoiceApproval, name: 'Imported twice' });
    expect(listedNames()).toEqual(['Imported twice', 'Order fulfilment']);
  });
});

describe('deleteWorkflow', () => {
  it('removes a workflow with its versions and test cases', () => {
    store().saveVersion();
    store().saveTestCase('Large invoice', '{}');
    store().addWorkflow(orderFulfilment);

    store().deleteWorkflow(invoiceApproval.id);

    expect(listedNames()).toEqual(['Order fulfilment']);
    expect(store().versionsByWorkflowId).toEqual({});
    expect(store().testCasesByWorkflowId).toEqual({});
  });

  it('opens the most recent other workflow, or a blank one once none is left', () => {
    store().addWorkflow(orderFulfilment);
    store().createWorkflow(invoiceApproval);

    store().deleteWorkflow(store().meta.id);
    expect(listedNames()).toEqual(['Order fulfilment', 'Invoice approval']);

    store().deleteWorkflow(store().meta.id);
    store().deleteWorkflow(store().meta.id);
    expect(listedNames()).toEqual(['Untitled workflow']);
    expect(store().nodes).toEqual([]);
  });
});
