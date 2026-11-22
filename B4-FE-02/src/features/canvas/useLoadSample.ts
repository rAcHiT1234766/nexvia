import type { Workflow } from '@/domain/types';
import { showToast } from '@/lib/toast';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import { useFitWorkflow } from './useFitWorkflow';

export function useLoadSample() {
  const createWorkflow = useWorkflowStore((state) => state.createWorkflow);
  const fitWorkflow = useFitWorkflow();

  return (sample: Workflow) => {
    createWorkflow(sample);
    fitWorkflow();
    // The name it was given, which has a number when the sample's name was taken.
    showToast(`Loaded the sample "${useWorkflowStore.getState().meta.name}".`);
  };
}
