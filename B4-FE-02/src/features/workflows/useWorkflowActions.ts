import { useFitWorkflow } from '@/features/canvas/useFitWorkflow';
import { confirmAction } from '@/lib/confirm';
import { useFocusAfterRemoval } from '@/lib/useFocusAfterRemoval';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import type { WorkflowSummary } from './useWorkflowList';

// Creating or opening a workflow closes the dialog. Deleting keeps it open, so the list shows
// what's left, and focus moves to the list.
export function useWorkflowActions(closeDialog: () => void) {
  const createWorkflow = useWorkflowStore((state) => state.createWorkflow);
  const openWorkflow = useWorkflowStore((state) => state.openWorkflow);
  const deleteWorkflow = useWorkflowStore((state) => state.deleteWorkflow);
  const fitWorkflow = useFitWorkflow();
  const { fallbackRef: listRef, expectRemoval } = useFocusAfterRemoval<HTMLUListElement>();

  return {
    listRef,
    handleCreate: () => {
      createWorkflow();
      closeDialog();
    },
    handleOpen: (workflowId: string) => {
      openWorkflow(workflowId);
      fitWorkflow();
      closeDialog();
    },
    handleDelete: async ({ id, name, isOpen }: WorkflowSummary) => {
      const isConfirmed = await confirmAction({
        title: `Delete "${name}"?`,
        message:
          "Its versions and test cases are deleted too, and this can't be undone. Export it first if you might need it again.",
        confirmLabel: 'Delete workflow',
      });
      if (isConfirmed) {
        expectRemoval();
        deleteWorkflow(id);
        if (isOpen) {
          fitWorkflow();
        }
      }
    },
  };
}
