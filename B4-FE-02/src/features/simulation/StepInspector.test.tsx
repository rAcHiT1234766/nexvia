/**
 * @jest-environment jsdom
 */

import { act, fireEvent, render, screen } from '@testing-library/react';

import { invoiceApproval } from '@/samples/invoiceApproval';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import { StepInspector } from './StepInspector';

const store = () => useWorkflowStore.getState();
const largeInvoice = { invoice: { id: 'INV-7', amount: 15000 }, approver: { email: 'a@b.co' } };
const showStep = (index: number) => act(() => store().setCursor(index));
const openTab = (name: string) => fireEvent.click(screen.getByRole('tab', { name }));
const panel = () => screen.getByRole('tabpanel');

beforeEach(() => {
  useWorkflowStore.setState(useWorkflowStore.getInitialState(), true);
  store().loadWorkflow(invoiceApproval);
});

describe('StepInspector', () => {
  it('shows the context growing from step to step', () => {
    store().startSimulation(largeInvoice);
    render(<StepInspector />);

    expect(screen.getByRole('heading', { name: 'Invoice received' })).toBeInTheDocument();
    expect(panel()).toHaveTextContent('steps: 0 fields');

    showStep(3);
    expect(screen.getByRole('heading', { name: 'Wait for approval' })).toBeInTheDocument();
    expect(panel()).toHaveTextContent('steps: 1 field');
    expect(panel()).toHaveTextContent('messageId:');

    showStep(5);
    expect(panel()).toHaveTextContent('steps: 3 fields');
  });

  it('shows what an action sends with its variables filled in', () => {
    store().startSimulation(largeInvoice);
    render(<StepInspector />);
    showStep(2);

    openTab('Parameters');

    expect(panel()).toHaveTextContent('to: "a@b.co"');
    expect(panel()).toHaveTextContent('subject: "Please approve invoice INV-7"');
  });

  it('explains which branch a condition took', () => {
    store().startSimulation(largeInvoice);
    render(<StepInspector />);
    showStep(1);

    expect(screen.getByRole('heading', { name: 'Took the Yes branch' })).toBeInTheDocument();
    expect(
      screen.getByText('trigger.invoice.amount (15000) is greater than 10000 → Yes'),
    ).toBeInTheDocument();
    openTab('Output');
    expect(panel()).toHaveTextContent('This step adds no data to the run.');
  });

  it('shows why a step failed', () => {
    store().loadWorkflow({
      ...invoiceApproval,
      nodes: invoiceApproval.nodes.map((node) =>
        node.id === 'n_prepare_transfer' && node.kind === 'action'
          ? { ...node, config: { ...node.config, mockResponse: { status: 502, body: '{}' } } }
          : node,
      ),
    });
    store().startSimulation({ invoice: { id: 'INV-8', amount: 50 } });
    render(<StepInspector />);
    showStep(2);

    expect(screen.getByRole('heading', { name: 'Prepare bank transfer' })).toBeInTheDocument();
    expect(screen.getByText('Failed')).toBeInTheDocument();
    expect(
      screen.getByText('The mock response has status 502, so the step failed.'),
    ).toBeInTheDocument();
  });
});
