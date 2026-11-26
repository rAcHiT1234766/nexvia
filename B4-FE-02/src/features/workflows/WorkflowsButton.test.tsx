/**
 * @jest-environment jsdom
 */

import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { ReactFlowProvider } from '@xyflow/react';

import { answerConfirmation, useConfirmStore } from '@/lib/confirm';
import { invoiceApproval } from '@/samples/invoiceApproval';
import { orderFulfilment } from '@/samples/orderFulfilment';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import { WorkflowsButton } from './WorkflowsButton';

const store = () => useWorkflowStore.getState();

function openDialog() {
  render(<WorkflowsButton />, { wrapper: ReactFlowProvider });
  fireEvent.click(screen.getByRole('button', { name: 'Workflows' }));
  return screen.getByRole('dialog', { name: 'Workflows' });
}

const rows = (dialog: HTMLElement) =>
  within(dialog)
    .getAllByRole('listitem')
    .map((row) => row.textContent);

// The dialog acts on the answer once the question's promise settles.
async function answer(isConfirmed: boolean) {
  await act(async () => {
    answerConfirmation(isConfirmed);
    await Promise.resolve();
  });
}

beforeEach(() => {
  useWorkflowStore.setState(useWorkflowStore.getInitialState(), true);
  useConfirmStore.setState({ pending: null });
  store().loadWorkflow(invoiceApproval);
  store().addWorkflow(orderFulfilment);
});

describe('WorkflowsButton', () => {
  it('lists the open workflow first, then the others, with their step counts', () => {
    const dialog = openDialog();

    expect(rows(dialog)).toEqual([
      'Order fulfilment9 stepsOpen nowDelete Order fulfilment',
      'Invoice approval6 stepsOpenDelete Invoice approval',
    ]);
    expect(within(dialog).getAllByRole('listitem')[0]).toHaveAttribute('aria-current', 'true');
  });

  it('opens another workflow and closes', () => {
    const dialog = openDialog();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Open Invoice approval' }));

    expect(store().meta.name).toBe('Invoice approval');
    expect(dialog).not.toBeInTheDocument();
  });

  it('starts a new workflow and keeps the open one in the list', () => {
    const dialog = openDialog();

    fireEvent.click(within(dialog).getByRole('button', { name: 'New workflow' }));

    expect(store().meta.name).toBe('Untitled workflow');
    expect(store().otherWorkflows.map(({ name }) => name)).toEqual([
      'Order fulfilment',
      'Invoice approval',
    ]);
  });

  it('asks before deleting a workflow, then keeps the dialog open with focus on the list', async () => {
    const dialog = openDialog();
    const deleteButton = within(dialog).getByRole('button', { name: 'Delete Invoice approval' });

    fireEvent.click(deleteButton);
    expect(useConfirmStore.getState().pending?.title).toBe('Delete "Invoice approval"?');
    await answer(false);
    expect(rows(dialog)).toHaveLength(2);

    deleteButton.focus();
    fireEvent.click(deleteButton);
    await answer(true);
    expect(rows(dialog)).toEqual(['Order fulfilment9 stepsOpen nowDelete Order fulfilment']);
    expect(within(dialog).getByRole('list', { name: 'Workflows' })).toHaveFocus();
  });
});
