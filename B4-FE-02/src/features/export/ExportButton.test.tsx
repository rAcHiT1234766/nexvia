/**
 * @jest-environment jsdom
 */

import { fireEvent, render, screen } from '@testing-library/react';

import { testNode, testWorkflow } from '@/domain/testing/testWorkflow';
import type { Workflow } from '@/domain/types';
import { validateWorkflow } from '@/domain/validation/validateWorkflow';
import { ValidationContext } from '@/features/validation/validationContext';
import { useToastStore } from '@/lib/toast';
import { invoiceApproval } from '@/samples/invoiceApproval';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import { ExportButton } from './ExportButton';

function renderButton(workflow: Workflow) {
  useWorkflowStore.getState().loadWorkflow(workflow);
  render(
    <ValidationContext value={validateWorkflow(workflow)}>
      <ExportButton />
    </ValidationContext>,
  );
  return screen.getByRole('button', { name: 'Export' });
}

beforeEach(() => {
  useToastStore.setState({ toasts: [] });
});

describe('ExportButton', () => {
  it('blocks the export and explains why while there are errors', () => {
    const button = renderButton(testWorkflow([testNode('send', 'action')]));

    expect(button).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(button);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(useToastStore.getState().toasts.at(-1)?.message).toBe(
      'Fix the 2 errors in the Problems panel before exporting.',
    );
  });

  it('includes the version number only while the workflow matches that version', () => {
    const button = renderButton(invoiceApproval);
    useWorkflowStore.getState().saveVersion();

    fireEvent.click(button);
    expect(screen.getByRole('dialog')).toHaveTextContent('"version": 1');
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));

    useWorkflowStore.getState().updateWorkflowMeta({ name: 'Invoice sign-off' });
    fireEvent.click(button);
    expect(screen.getByRole('dialog')).not.toHaveTextContent('"version"');
  });

  it('previews the exported JSON with a download named after the workflow', () => {
    fireEvent.click(renderButton(invoiceApproval));

    const dialog = screen.getByRole('dialog', { name: 'Export workflow' });
    expect(dialog).toHaveTextContent('"specVersion": "1.0.0"');
    expect(
      screen.getByRole('button', { name: 'Download invoice-approval.json' }),
    ).toBeInTheDocument();
  });
});
