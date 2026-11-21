/**
 * @jest-environment jsdom
 */

import { fireEvent, render, screen, within } from '@testing-library/react';

import { useToastStore } from '@/lib/toast';
import { invoiceApproval } from '@/samples/invoiceApproval';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import { SaveVersionButton } from './SaveVersionButton';

const store = () => useWorkflowStore.getState();
const lastToast = () => useToastStore.getState().toasts.at(-1)?.message;

function renderButton() {
  render(<SaveVersionButton />);
  return screen.getByRole('button', { name: 'Save version' });
}

beforeAll(() => {
  // jsdom doesn't implement modal dialogs, so opening one just marks it open.
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.open = true;
  };
});

beforeEach(() => {
  useWorkflowStore.setState(useWorkflowStore.getInitialState(), true);
  useToastStore.setState({ toasts: [] });
  store().loadWorkflow(invoiceApproval);
});

describe('SaveVersionButton', () => {
  it('saves the next version with an optional description', () => {
    fireEvent.click(renderButton());
    const dialog = screen.getByRole('dialog', { name: 'Save v1' });
    fireEvent.change(screen.getByRole('textbox', { name: 'What changed? (optional)' }), {
      target: { value: 'First draft' },
    });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save version' }));

    expect(dialog).not.toBeInTheDocument();
    expect(store().versionsByWorkflowId[invoiceApproval.id]).toMatchObject([
      { number: 1, message: 'First draft' },
    ]);
    expect(lastToast()).toBe('Saved v1.');
  });

  it('explains that there is nothing to save when the workflow matches the latest version', () => {
    store().saveVersion();
    const button = renderButton();

    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(screen.queryByText(/Changes since/)).not.toBeInTheDocument();
    fireEvent.click(button);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(lastToast()).toBe('No changes since v1.');
  });
});
