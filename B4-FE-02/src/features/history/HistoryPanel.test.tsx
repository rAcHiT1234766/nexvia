/**
 * @jest-environment jsdom
 */

import { act, fireEvent, render, screen, within } from '@testing-library/react';

import { withRuleValues } from '@/domain/testing/testWorkflow';
import { useToastStore } from '@/lib/toast';
import { invoiceApproval } from '@/samples/invoiceApproval';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import { CanvasComparisonProvider } from './CanvasComparisonProvider';
import { HistoryPanel } from './HistoryPanel';

const store = () => useWorkflowStore.getState();
const versionNumbers = () =>
  (store().versionsByWorkflowId[invoiceApproval.id] ?? []).map((version) => version.number);
const lastToast = () => useToastStore.getState().toasts.at(-1)?.message;

// v1 is the sample, v2 lowers the amount limit to 5000.
function saveTwoVersions() {
  store().saveVersion('First draft');
  store().loadWorkflow(withRuleValues(invoiceApproval, '5000'));
  store().saveVersion();
  render(<HistoryPanel />, { wrapper: CanvasComparisonProvider });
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

afterEach(() => {
  jest.restoreAllMocks();
});

describe('HistoryPanel', () => {
  it('suggests saving a version when there are none', () => {
    render(<HistoryPanel />, { wrapper: CanvasComparisonProvider });

    expect(screen.getByText(/^No versions yet/)).toBeInTheDocument();
  });

  it('lists versions newest first and marks the current one', () => {
    saveTwoVersions();

    const [newest, oldest] = screen.getAllByRole('listitem');
    expect(newest).toHaveTextContent(/^v2No descriptionCurrent/);
    expect(oldest).toHaveTextContent(/^v1First draft/);
    expect(screen.queryByRole('button', { name: 'Restore v2' })).not.toBeInTheDocument();
  });

  it('compares two versions and shows exactly the one changed field (AC-4a)', () => {
    saveTwoVersions();
    const v2 = store().versionsByWorkflowId[invoiceApproval.id]?.[1];

    fireEvent.click(screen.getByRole('button', { name: 'Compare v1' }));
    const dialog = screen.getByRole('dialog', { name: 'Compare versions' });
    fireEvent.change(within(dialog).getByRole('combobox', { name: 'To' }), {
      target: { value: v2?.id },
    });

    const changes = within(dialog).getByRole('region', { name: 'Changes' });
    expect(
      within(changes)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual([`Changed 'Amount over 10,000?': rules[0].value "10000" → "5000"`]);
    expect(dialog.querySelectorAll('.jsondiffpatch-modified')).toHaveLength(1);
  });

  it('asks before restoring over unsaved changes, then records the rollback (AC-4b)', () => {
    saveTwoVersions();
    act(() => store().updateWorkflowMeta({ name: 'Unsaved name' }));
    const confirm = jest.spyOn(window, 'confirm').mockReturnValue(true);

    fireEvent.click(screen.getByRole('button', { name: 'Restore v1' }));

    expect(confirm).toHaveBeenCalledTimes(1);
    expect(store().meta.name).toBe('Invoice approval');
    expect(versionNumbers()).toEqual([1, 2, 3]);
    expect(lastToast()).toBe('Restored v1 as v3.');
  });

  it('keeps the draft when restoring is cancelled', () => {
    saveTwoVersions();
    act(() => store().updateWorkflowMeta({ name: 'Unsaved name' }));
    jest.spyOn(window, 'confirm').mockReturnValue(false);

    fireEvent.click(screen.getByRole('button', { name: 'Restore v1' }));

    expect(store().meta.name).toBe('Unsaved name');
    expect(versionNumbers()).toEqual([1, 2]);
  });
});
