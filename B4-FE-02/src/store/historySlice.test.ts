/**
 * @jest-environment jsdom
 */

import { testNode, testWorkflow } from '@/domain/testing/testWorkflow';

import { EDIT_PAUSE_MS, MAX_UNDO_STEPS } from './historySlice';
import { useWorkflowStore } from './useWorkflowStore';

const store = () => useWorkflowStore.getState();
const nodeNames = () => store().nodes.map((node) => node.data.name);
const waitForPause = () => jest.advanceTimersByTime(EDIT_PAUSE_MS);

function rename(name: string) {
  store().updateWorkflowMeta({ name });
}

function dragTrigger(x: number, isDragging: boolean) {
  store().onNodesChange([
    { type: 'position', id: 'trigger', position: { x, y: 0 }, dragging: isDragging },
  ]);
}

beforeEach(() => {
  jest.useFakeTimers();
  useWorkflowStore.setState(useWorkflowStore.getInitialState(), true);
  store().loadWorkflow(testWorkflow([testNode('trigger', 'trigger')]));
});

afterEach(() => {
  jest.useRealTimers();
});

describe('undo and redo', () => {
  it('goes back and forward through recorded changes', () => {
    store().addNode('action', { x: 300, y: 0 });
    waitForPause();
    store().addNode('delay', { x: 600, y: 0 });
    waitForPause();

    store().undo();
    expect(nodeNames()).toEqual(['trigger', 'Action']);
    store().undo();
    expect(nodeNames()).toEqual(['trigger']);
    store().redo();
    expect(nodeNames()).toEqual(['trigger', 'Action']);
  });

  it('treats a burst of edits as one step', () => {
    rename('I');
    jest.advanceTimersByTime(EDIT_PAUSE_MS - 100);
    rename('In');
    jest.advanceTimersByTime(EDIT_PAUSE_MS - 100);
    rename('Invoices');
    waitForPause();

    expect(store().past).toHaveLength(1);
    store().undo();
    expect(store().meta.name).toBe('Test workflow');
  });

  it('records a drag once it ends, however long it pauses', () => {
    dragTrigger(10, true);
    jest.advanceTimersByTime(EDIT_PAUSE_MS * 3);
    dragTrigger(20, true);
    jest.advanceTimersByTime(EDIT_PAUSE_MS * 3);
    dragTrigger(30, false);
    waitForPause();

    expect(store().past).toHaveLength(1);
    store().undo();
    expect(store().nodes[0]?.position).toEqual({ x: 0, y: 0 });
  });

  it('includes an edit that has not paused yet', () => {
    rename('Invoices');
    store().undo();

    expect(store().meta.name).toBe('Test workflow');
    expect(store().future).toHaveLength(1);
  });

  it('forgets what was undone once something else changes', () => {
    rename('Invoices');
    store().undo();
    rename('Orders');
    waitForPause();

    store().redo();
    expect(store().meta.name).toBe('Orders');
  });

  it('keeps the selection of nodes that are still there', () => {
    store().addNode('action', { x: 300, y: 0 });
    waitForPause();
    store().selectNodes(['trigger']);
    rename('Invoices');
    store().undo();

    expect(store().nodes.map((node) => Boolean(node.selected))).toEqual([true, false]);
  });

  it('undoes restoring a version like any other change', () => {
    store().saveVersion('Just the trigger');
    store().addNode('action', { x: 300, y: 0 });
    waitForPause();
    const [version] = store().versionsByWorkflowId.wf_test ?? [];
    store().rollbackTo(version?.id ?? '');
    waitForPause();

    store().undo();
    expect(nodeNames()).toEqual(['trigger', 'Action']);
  });

  it(`keeps the latest ${MAX_UNDO_STEPS} steps`, () => {
    for (let count = 1; count <= MAX_UNDO_STEPS + 5; count += 1) {
      rename(`Name ${count}`);
      waitForPause();
    }

    expect(store().past).toHaveLength(MAX_UNDO_STEPS);
    expect(store().past[0]?.name).toBe('Name 5');
  });

  it('does nothing while a simulation is open', () => {
    rename('Invoices');
    waitForPause();
    store().startSimulation({});

    store().undo();
    expect(store().meta.name).toBe('Invoices');
  });
});

describe('what is not recorded', () => {
  it('ignores selecting nodes', () => {
    store().selectNodes(['trigger']);
    waitForPause();

    expect(store().past).toEqual([]);
  });

  it('starts afresh when another workflow is loaded', () => {
    rename('Invoices');
    waitForPause();
    store().loadWorkflow({ ...testWorkflow([]), id: 'wf_other' });
    waitForPause();

    expect(store().past).toEqual([]);
    expect(store().future).toEqual([]);
  });
});
