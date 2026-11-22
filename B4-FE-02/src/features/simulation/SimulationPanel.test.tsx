/**
 * @jest-environment jsdom
 */

import { act, fireEvent, render, screen, within } from '@testing-library/react';
import type { ReactNode } from 'react';

import { testNode, testWorkflow } from '@/domain/testing/testWorkflow';
import type { Workflow } from '@/domain/types';
import { validateWorkflow } from '@/domain/validation/validateWorkflow';
import { CanvasComparisonProvider } from '@/features/history/CanvasComparisonProvider';
import { TestSuiteProvider } from '@/features/testSuite/TestSuiteProvider';
import { ValidationContext } from '@/features/validation/validationContext';
import { answerConfirmation } from '@/lib/confirm';
import { useToastStore } from '@/lib/toast';
import { invoiceApproval } from '@/samples/invoiceApproval';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import { SimulationPanel } from './SimulationPanel';

const store = () => useWorkflowStore.getState();
const lastToast = () => useToastStore.getState().toasts.at(-1)?.message;

function renderPanel(workflow: Workflow) {
  store().loadWorkflow(workflow);
  const wrapper = ({ children }: { children: ReactNode }) => (
    <ValidationContext value={validateWorkflow(workflow)}>
      <CanvasComparisonProvider>
        <TestSuiteProvider>{children}</TestSuiteProvider>
      </CanvasComparisonProvider>
    </ValidationContext>
  );
  render(<SimulationPanel />, { wrapper });
}

function runWith(event: unknown) {
  fireEvent.change(screen.getByLabelText('Mock event'), {
    target: { value: JSON.stringify(event) },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Run simulation' }));
}

function saveEventAs(name: string) {
  fireEvent.click(screen.getByRole('button', { name: 'Save current event' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Save test case' }));
  fireEvent.change(dialog.getByLabelText('Name'), { target: { value: name } });
  fireEvent.click(dialog.getByRole('button', { name: 'Save test case' }));
}

const timeline = () => within(screen.getByRole('list', { name: 'Steps' }));
const stepNames = () =>
  timeline()
    .getAllByRole('button')
    .map((step) => step.textContent);

beforeEach(() => {
  useWorkflowStore.setState(useWorkflowStore.getInitialState(), true);
  useToastStore.setState({ toasts: [] });
});

describe('SimulationPanel', () => {
  it("starts from the trigger's sample payload", () => {
    renderPanel(invoiceApproval);

    expect(screen.getByLabelText('Mock event')).toHaveDisplayValue(/"id": "INV-1042"/);
  });

  it('lists the Yes branch for a large invoice and the No branch for a small one', () => {
    renderPanel(invoiceApproval);

    runWith({ invoice: { id: 'INV-1', amount: 15000 }, approver: { email: 'a@b.co' } });
    expect(stepNames()[1]).toMatch(/Amount over 10,000\?Yes/);
    expect(stepNames()[2]).toMatch(/Ask manager to approve/);

    fireEvent.click(screen.getByRole('button', { name: 'Exit simulation' }));
    runWith({ invoice: { id: 'INV-2', amount: 5000 } });
    expect(stepNames()[1]).toMatch(/Amount over 10,000\?No/);
    expect(stepNames()[2]).toMatch(/Prepare bank transfer/);
  });

  it('shows each moment on the simulated clock once, so the wait stands out', () => {
    renderPanel(invoiceApproval);

    runWith({ invoice: { id: 'INV-1', amount: 15000 }, approver: { email: 'a@b.co' } });

    expect(stepNames()).toEqual([
      '1CompletedInvoice receivedStart',
      '2CompletedAmount over 10,000?Yes',
      '3CompletedAsk manager to approve',
      '4CompletedWait for approval',
      '5CompletedPrepare bank transfer+2 days',
      '6CompletedArchive invoice',
    ]);
  });

  it('shows the step that was clicked and pauses there', () => {
    renderPanel(invoiceApproval);
    runWith({ invoice: { id: 'INV-1', amount: 15000 }, approver: { email: 'a@b.co' } });

    fireEvent.click(timeline().getByRole('button', { name: /Ask manager to approve/ }));

    expect(store()).toMatchObject({ cursor: 2, isPlaying: false });
    expect(screen.getByText('Step 3 of 6')).toBeInTheDocument();
  });

  it('saves the mock event as a named test case and runs it again later', () => {
    renderPanel(invoiceApproval);
    const smallInvoice = JSON.stringify({ invoice: { id: 'INV-2', amount: 5000 } });
    fireEvent.change(screen.getByLabelText('Mock event'), { target: { value: smallInvoice } });

    saveEventAs('Small invoice');

    fireEvent.change(screen.getByLabelText('Mock event'), { target: { value: '{}' } });
    fireEvent.click(screen.getByRole('button', { name: 'Run Small invoice' }));

    expect(stepNames()[1]).toMatch(/Amount over 10,000\?No/);
  });

  it('deletes a test case only once confirmed, keeping focus in its section', async () => {
    renderPanel(invoiceApproval);
    saveEventAs('Small invoice');
    const deleteButtonName = { name: 'Delete Small invoice' };
    const answerDelete = async (isConfirmed: boolean) => {
      const deleteButton = screen.getByRole('button', deleteButtonName);
      deleteButton.focus();
      fireEvent.click(deleteButton);
      await act(async () => {
        answerConfirmation(isConfirmed);
        await Promise.resolve();
      });
    };

    await answerDelete(false);
    expect(screen.getByRole('button', deleteButtonName)).toBeInTheDocument();

    await answerDelete(true);
    expect(screen.queryByRole('button', deleteButtonName)).not.toBeInTheDocument();
    expect(lastToast()).toBe('Deleted the test case Small invoice.');
    expect(screen.getByRole('region', { name: 'Saved test cases' })).toHaveFocus();
  });

  it("doesn't run a mock event that isn't valid JSON", () => {
    renderPanel(invoiceApproval);

    fireEvent.change(screen.getByLabelText('Mock event'), { target: { value: '{ "invoice": ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Run simulation' }));

    expect(screen.getByText(/^This isn't valid JSON/)).toBeInTheDocument();
    expect(store().run).toBeNull();
  });

  it('refuses to run while the workflow has errors', () => {
    renderPanel(testWorkflow([testNode('start', 'trigger'), testNode('send', 'action')]));

    fireEvent.click(screen.getByRole('button', { name: 'Run simulation' }));

    expect(store().run).toBeNull();
    expect(lastToast()).toMatch(/^Fix the \d+ errors in the Problems panel before simulating\.$/);
  });
});
