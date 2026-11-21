import type { Workflow } from '@/domain/types';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import { useFitWorkflow } from './useFitWorkflow';

// Loads a workflow in place of the current one, asking first if that would clear any work.
// Returns whether it was loaded.
export function useReplaceWorkflow() {
  const loadWorkflow = useWorkflowStore((state) => state.loadWorkflow);
  const fitWorkflow = useFitWorkflow();

  return (workflow: Workflow): boolean => {
    const hasNodes = useWorkflowStore.getState().nodes.length > 0;
    const message = `Replace the current workflow with "${workflow.name}"? The current canvas will be cleared.`;
    if (hasNodes && !window.confirm(message)) {
      return false;
    }
    loadWorkflow(workflow);
    fitWorkflow();
    return true;
  };
}
