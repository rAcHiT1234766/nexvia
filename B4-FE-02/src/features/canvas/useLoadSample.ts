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
    showToast(`Loaded the sample "${sample.name}".`);
  };
}
