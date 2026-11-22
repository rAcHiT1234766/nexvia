/**
 * @jest-environment jsdom
 */

import { fireEvent, render, screen, within } from '@testing-library/react';

import { invoiceApproval } from '@/samples/invoiceApproval';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import { NextStepFields } from './NextStepFields';

const store = () => useWorkflowStore.getState();
const optionNames = (label: string) =>
  within(screen.getByLabelText(label))
    .getAllByRole('option')
    .map((option) => option.textContent);

beforeEach(() => {
  useWorkflowStore.setState(useWorkflowStore.getInitialState(), true);
  store().loadWorkflow(invoiceApproval);
  render(<NextStepFields nodeId="n_check_amount" kind="condition" />);
});

describe('NextStepFields', () => {
  it('shows where each branch leads and offers every step except the trigger and itself', () => {
    expect(screen.getByLabelText('Next step (Yes)')).toHaveDisplayValue('Ask manager to approve');
    expect(screen.getByLabelText('Next step (No)')).toHaveDisplayValue('Prepare bank transfer');
    expect(optionNames('Next step (Yes)')).toEqual([
      'None, the run ends here',
      'Ask manager to approve',
      'Wait for approval',
      'Prepare bank transfer',
      'Archive invoice',
    ]);
  });

  it('connects the branch to the chosen step, or ends the path there', () => {
    fireEvent.change(screen.getByLabelText('Next step (Yes)'), {
      target: { value: 'n_archive_invoice' },
    });
    fireEvent.change(screen.getByLabelText('Next step (No)'), { target: { value: '' } });

    const fromCheck = store().edges.filter((edge) => edge.source === 'n_check_amount');
    expect(fromCheck).toEqual([
      expect.objectContaining({ sourceHandle: 'true', target: 'n_archive_invoice' }),
    ]);
    expect(screen.getByLabelText('Next step (Yes)')).toHaveDisplayValue('Archive invoice');
    expect(screen.getByLabelText('Next step (No)')).toHaveDisplayValue('None, the run ends here');
  });

  it('offers an action a failure path next to its usual next step', () => {
    render(<NextStepFields nodeId="n_request_approval" kind="action" />);

    fireEvent.change(screen.getByLabelText('Next step (On failure)'), {
      target: { value: 'n_archive_invoice' },
    });

    expect(screen.getByLabelText('Next step')).toHaveDisplayValue('Wait for approval');
    expect(store().edges).toContainEqual(
      expect.objectContaining({
        source: 'n_request_approval',
        sourceHandle: 'failure',
        target: 'n_archive_invoice',
      }),
    );
  });
});
