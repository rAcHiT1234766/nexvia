/**
 * @jest-environment jsdom
 */

import { useToastStore } from '@/lib/toast';
import { invoiceApproval } from '@/samples/invoiceApproval';

import { useWorkflowStore } from './useWorkflowStore';
import { toWorkflow } from './workflowMapping';

const STORAGE_KEY = 'flowcanvas';
const store = () => useWorkflowStore.getState();

// A page reload starts from fresh state and reads whatever is in storage.
async function reloadFromStorage(saved: string | null) {
  useWorkflowStore.setState(useWorkflowStore.getInitialState(), true);
  if (saved === null) {
    localStorage.removeItem(STORAGE_KEY);
  } else {
    localStorage.setItem(STORAGE_KEY, saved);
  }
  await useWorkflowStore.persist.rehydrate();
}

const fillStorage = () =>
  jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('The quota has been exceeded.', 'QuotaExceededError');
  });

const toastMessages = () => useToastStore.getState().toasts.map((toast) => toast.message);

beforeEach(() => {
  localStorage.clear();
  useToastStore.setState({ toasts: [] });
  useWorkflowStore.setState(useWorkflowStore.getInitialState(), true);
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('workflow persistence', () => {
  it('restores the exact graph after a reload', async () => {
    store().updateWorkflowMeta({ name: 'Order intake', description: 'New orders' });
    store().addNode('trigger', { x: 12, y: 34 });
    store().addNode('condition', { x: 300, y: 40 });
    const [triggerId = '', conditionId = ''] = store().nodes.map((node) => node.id);
    store().onConnect({
      source: triggerId,
      target: conditionId,
      sourceHandle: 'out',
      targetHandle: null,
    });
    const before = toWorkflow(store());

    await reloadFromStorage(localStorage.getItem(STORAGE_KEY));

    expect(toWorkflow(store())).toEqual(before);
    expect(toastMessages()).toEqual([]);
  });

  it('keeps working and warns once when the browser storage is full', () => {
    const setItem = fillStorage();

    store().addNode('trigger', { x: 0, y: 0 });
    store().addNode('action', { x: 300, y: 0 });

    expect(store().nodes).toHaveLength(2);
    expect(toastMessages()).toEqual([expect.stringMatching(/^FlowCanvas couldn't save/)]);

    // Once a save works again, a later failure is worth another warning.
    setItem.mockRestore();
    store().updateWorkflowMeta({ name: 'Saved again' });
    fillStorage();
    store().updateWorkflowMeta({ name: 'Full again' });

    expect(toastMessages()).toHaveLength(2);
  });

  it('starts fresh and says so when the saved data is not valid JSON', async () => {
    await reloadFromStorage('{"state": {"workflow"');

    expect(store().nodes).toEqual([]);
    expect(toastMessages()).toEqual([
      "Your saved work couldn't be read, so FlowCanvas started afresh.",
    ]);
  });

  it('keeps a copy of unreadable data before the next save replaces it', async () => {
    const unreadable = JSON.stringify({ state: { workflow: { id: 'wf_1' } }, version: 2 });
    await reloadFromStorage(unreadable);

    store().addNode('trigger', { x: 0, y: 0 });

    expect(localStorage.getItem(STORAGE_KEY)).not.toBe(unreadable);
    expect(localStorage.getItem('flowcanvas-unreadable')).toBe(unreadable);
  });

  it('starts fresh when the saved workflow has the wrong shape', async () => {
    const workflow = { id: 'wf_1', nodes: 'not a list' };
    const corrupt = { state: { workflow, versionsByWorkflowId: {} }, version: 2 };

    await reloadFromStorage(JSON.stringify(corrupt));

    expect(store().meta.id).not.toBe('wf_1');
    expect(toastMessages()).toHaveLength(1);
  });

  it('keeps saved versions after a reload', async () => {
    store().loadWorkflow(invoiceApproval);
    store().saveVersion('First draft');
    const versions = store().versionsByWorkflowId;

    await reloadFromStorage(localStorage.getItem(STORAGE_KEY));

    expect(store().versionsByWorkflowId).toEqual(versions);
    expect(store().meta.id).toBe(invoiceApproval.id);
  });

  it('keeps saved test cases after a reload', async () => {
    store().loadWorkflow(invoiceApproval);
    store().saveTestCase('Large invoice', '{ "invoice": { "amount": 20000 } }');
    const testCases = store().testCasesByWorkflowId;

    await reloadFromStorage(localStorage.getItem(STORAGE_KEY));

    expect(store().testCasesByWorkflowId).toEqual(testCases);
  });

  it('keeps the drafts of the workflows that are not open after a reload', async () => {
    store().loadWorkflow(invoiceApproval);
    store().createWorkflow();
    store().addNode('trigger', { x: 0, y: 0 });

    await reloadFromStorage(localStorage.getItem(STORAGE_KEY));

    expect(store().meta.name).toBe('Untitled workflow');
    expect(store().otherWorkflows).toEqual([invoiceApproval]);
  });

  it('reads data saved before test cases and the workflow list existed', async () => {
    const saved = { state: { workflow: invoiceApproval, versionsByWorkflowId: {} }, version: 2 };

    await reloadFromStorage(JSON.stringify(saved));

    expect(toWorkflow(store())).toEqual(invoiceApproval);
    expect(store().testCasesByWorkflowId).toEqual({});
    expect(store().otherWorkflows).toEqual([]);
    expect(toastMessages()).toEqual([]);
  });

  it('upgrades a workflow saved before version history existed', async () => {
    const saved = { state: { workflow: invoiceApproval }, version: 1 };

    await reloadFromStorage(JSON.stringify(saved));

    expect(toWorkflow(store())).toEqual(invoiceApproval);
    expect(store().versionsByWorkflowId).toEqual({});
    expect(toastMessages()).toEqual([]);
  });

  it('starts with an empty workflow when nothing has been saved yet', async () => {
    await reloadFromStorage(null);

    expect(store()).toMatchObject({ nodes: [], edges: [], meta: { name: 'Untitled workflow' } });
    expect(toastMessages()).toEqual([]);
  });

  // The other tests reload into a store that already exists. On a real page load, saved work is
  // read while the store is being created.
  it.each([
    ['saved work', JSON.stringify({ state: { workflow: invoiceApproval }, version: 1 })],
    ['nothing saved', null],
  ])('opens the page with %s without a warning', async (_case, saved) => {
    if (saved !== null) {
      localStorage.setItem(STORAGE_KEY, saved);
    }

    await jest.isolateModulesAsync(async () => {
      const { useWorkflowStore: pageStore } = await import('./useWorkflowStore');
      const { useToastStore: pageToasts } = await import('@/lib/toast');

      expect(pageStore.persist.hasHydrated()).toBe(true);
      expect(pageStore.getState().meta.name).toBe(saved ? 'Invoice approval' : 'Untitled workflow');
      expect(pageToasts.getState().toasts).toEqual([]);
    });
  });
});
