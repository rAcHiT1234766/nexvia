import type { Workflow } from '@/domain/types';
import { useFitWorkflow } from '@/features/canvas/useFitWorkflow';
import { confirmAction } from '@/lib/confirm';
import { useWorkflowStore, type WorkflowStore } from '@/store/useWorkflowStore';

function findListedName({ meta, otherWorkflows }: WorkflowStore, workflowId: string) {
  return meta.id === workflowId
    ? meta.name
    : otherWorkflows.find(({ id }) => id === workflowId)?.name;
}

// Opens an imported or shared workflow next to the others. One that's already in the list
// replaces its draft, so that asks first. Returns whether it was opened.
export function useAddWorkflow() {
  const addWorkflow = useWorkflowStore((state) => state.addWorkflow);
  const fitWorkflow = useFitWorkflow();

  return async (workflow: Workflow): Promise<boolean> => {
    const listedName = findListedName(useWorkflowStore.getState(), workflow.id);
    const isConfirmed =
      listedName === undefined ||
      (await confirmAction({
        title: `Replace your draft of "${listedName}"?`,
        message:
          'This workflow is already in your list. Its saved versions and test cases are kept.',
        confirmLabel: 'Replace draft',
      }));
    if (!isConfirmed) {
      return false;
    }
    addWorkflow(workflow);
    fitWorkflow();
    return true;
  };
}
