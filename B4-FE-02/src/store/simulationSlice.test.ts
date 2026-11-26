/**
 * @jest-environment jsdom
 */

import { invoiceApproval } from '@/samples/invoiceApproval';
import { orderFulfilment } from '@/samples/orderFulfilment';

import { selectIsSimulating, selectMockEventText } from './simulationSlice';
import { useWorkflowStore } from './useWorkflowStore';

const store = () => useWorkflowStore.getState();
const largeInvoice = { invoice: { id: 'INV-1', amount: 15000 }, approver: { email: 'a@b.co' } };
const lastIndex = () => (store().run?.steps.length ?? 0) - 1;

beforeEach(() => {
  useWorkflowStore.setState(useWorkflowStore.getInitialState(), true);
  store().loadWorkflow(invoiceApproval);
});

describe('the simulation slice', () => {
  it('runs the current workflow and plays it from the first step', () => {
    store().startSimulation(largeInvoice);

    expect(selectIsSimulating(store())).toBe(true);
    expect(store().run?.status).toBe('completed');
    expect(store().run?.steps[0]?.input.trigger).toEqual(largeInvoice);
    expect(store()).toMatchObject({ cursor: 0, isPlaying: true });
  });

  it('moves on a step at a time and pauses on the last step', () => {
    store().startSimulation(largeInvoice);
    for (let step = 0; step < lastIndex(); step += 1) {
      store().advancePlayback();
    }

    expect(store()).toMatchObject({ cursor: lastIndex(), isPlaying: false });
    store().advancePlayback();
    expect(store().cursor).toBe(lastIndex());
  });

  it('pauses when jumping to a step, and stays within the run', () => {
    store().startSimulation(largeInvoice);

    store().setCursor(2);
    expect(store()).toMatchObject({ cursor: 2, isPlaying: false });
    store().setCursor(-3);
    expect(store().cursor).toBe(0);
    store().setCursor(99);
    expect(store().cursor).toBe(lastIndex());
  });

  it('shows the step a node ran in, and ignores nodes the run skipped', () => {
    store().startSimulation(largeInvoice);

    store().showNodeStep('n_request_approval');
    expect(store()).toMatchObject({ cursor: 2, isPlaying: false });
    store().showNodeStep('n_prepare_transfer');
    expect(store().cursor).toBe(4);

    store().startSimulation({ invoice: { id: 'INV-2', amount: 50 } });
    store().showNodeStep('n_request_approval');
    expect(store().cursor).toBe(0);
  });

  it('clears the selection, since nodes cannot be selected during a run', () => {
    store().selectNodes(['n_check_amount']);

    store().startSimulation(largeInvoice);

    expect(store().nodes.some((node) => node.selected)).toBe(false);
  });

  it('replays from the start when playing from the last step', () => {
    store().startSimulation(largeInvoice);
    store().setCursor(lastIndex());

    store().setPlaying(true);

    expect(store()).toMatchObject({ cursor: 0, isPlaying: true });
  });

  it('goes back to editing when stopped, keeping the speed and the typed event', () => {
    store().setSpeed(4);
    store().setMockEventDraft('{ "invoice": { "amount": 500 } }');
    store().startSimulation(largeInvoice);

    store().stopSimulation();

    expect(selectIsSimulating(store())).toBe(false);
    expect(store()).toMatchObject({ speed: 4, mockEventDraft: '{ "invoice": { "amount": 500 } }' });
  });

  it('ends the simulation when another workflow is loaded, forgetting its event', () => {
    store().setMockEventDraft('{}');
    store().startSimulation(largeInvoice);

    store().loadWorkflow(invoiceApproval);
    expect(store()).toMatchObject({ run: null, mockEventDraft: '{}' });

    store().loadWorkflow(orderFulfilment);
    expect(store().mockEventDraft).toBeNull();
  });

  it("starts from the trigger's sample payload until an event is typed", () => {
    expect(JSON.parse(selectMockEventText(store()))).toMatchObject({
      invoice: { id: 'INV-1042' },
    });

    store().setMockEventDraft('{ "invoice": {} }');
    expect(selectMockEventText(store())).toBe('{ "invoice": {} }');
  });
});
