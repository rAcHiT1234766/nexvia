/**
 * @jest-environment jsdom
 */

import { ReactFlowProvider } from '@xyflow/react';
import { act, renderHook } from '@testing-library/react';

import type { Workflow } from '@/domain/types';
import { answerConfirmation, useConfirmStore } from '@/lib/confirm';
import { useToastStore } from '@/lib/toast';
import { invoiceApproval } from '@/samples/invoiceApproval';
import { orderFulfilment } from '@/samples/orderFulfilment';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import { useLoadSample } from './useLoadSample';

// Answers the question about replacing the canvas, when there is one.
async function loadSample(sample: Workflow, answer = true) {
  const { result } = renderHook(useLoadSample, { wrapper: ReactFlowProvider });
  await act(async () => {
    const loading = result.current(sample);
    answerConfirmation(answer);
    await loading;
  });
}

const store = () => useWorkflowStore.getState();
const toastMessages = () => useToastStore.getState().toasts.map((toast) => toast.message);

beforeEach(() => {
  useWorkflowStore.setState(useWorkflowStore.getInitialState(), true);
  useToastStore.setState({ toasts: [] });
  useConfirmStore.setState({ pending: null });
});

describe('useLoadSample', () => {
  it('loads the sample as a workflow of its own and says so', async () => {
    await loadSample(invoiceApproval);

    expect(store().meta).toMatchObject({ name: 'Invoice approval' });
    expect(store().meta.id).not.toBe(invoiceApproval.id);
    expect(toastMessages()).toEqual(['Loaded the sample "Invoice approval".']);
  });

  it('keeps the current workflow when replacing it is cancelled', async () => {
    await loadSample(invoiceApproval);
    await loadSample(orderFulfilment, false);

    expect(store().meta.name).toBe('Invoice approval');
    expect(toastMessages()).toEqual(['Loaded the sample "Invoice approval".']);
  });
});
