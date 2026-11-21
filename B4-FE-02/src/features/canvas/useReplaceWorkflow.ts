import type { Workflow } from '@/domain/types';
import { confirmAction } from '@/lib/confirm';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import { useFitWorkflow } from './useFitWorkflow';

// Loads a workflow in place of the current one, asking first if that would clear any work.
// Returns whether it was loaded.
export function useReplaceWorkflow() {
  const loadWorkflow = useWorkflowStore((state) => state.loadWorkflow);
  const fitWorkflow = useFitWorkflow();

  return async (workflow: Workflow): Promise<boolean> => {
    const hasNodes = useWorkflowStore.getState().nodes.length > 0;
    const isConfirmed =
      !hasNodes ||
      (await confirmAction({
        title: `Replace the workflow with "${workflow.name}"?`,
        message: 'The current canvas will be cleared.',
        confirmLabel: 'Replace workflow',
      }));
    if (!isConfirmed) {
      return false;
    }
    loadWorkflow(workflow);
    fitWorkflow();
    return true;
  };
}
