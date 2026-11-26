/**
 * @jest-environment jsdom
 */

import { act, renderHook } from '@testing-library/react';
import { ReactFlowProvider } from '@xyflow/react';

import type { Workflow } from '@/domain/types';
import { useToastStore } from '@/lib/toast';
import { invoiceApproval } from '@/samples/invoiceApproval';
import { orderFulfilment } from '@/samples/orderFulfilment';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import { useLoadSample } from './useLoadSample';

function loadSample(sample: Workflow) {
  const { result } = renderHook(useLoadSample, { wrapper: ReactFlowProvider });
  act(() => result.current(sample));
}

const store = () => useWorkflowStore.getState();
const toastMessages = () => useToastStore.getState().toasts.map((toast) => toast.message);

beforeEach(() => {
  useWorkflowStore.setState(useWorkflowStore.getInitialState(), true);
  useToastStore.setState({ toasts: [] });
});

describe('useLoadSample', () => {
  it('loads the sample as a workflow of its own and says so', () => {
    loadSample(invoiceApproval);

    expect(store().meta).toMatchObject({ name: 'Invoice approval' });
    expect(store().meta.id).not.toBe(invoiceApproval.id);
    expect(toastMessages()).toEqual(['Loaded the sample "Invoice approval".']);
  });

  it('keeps the current workflow in the list without asking', () => {
    loadSample(invoiceApproval);
    loadSample(orderFulfilment);

    expect(store().meta.name).toBe('Order fulfilment');
    expect(store().otherWorkflows.map(({ name }) => name)).toEqual(['Invoice approval']);
  });

  it('names the copy it made when the sample was already loaded', () => {
    loadSample(invoiceApproval);
    loadSample(invoiceApproval);

    expect(toastMessages().at(-1)).toBe('Loaded the sample "Invoice approval 2".');
  });
});
