import type { Workflow } from '@/domain/types';
import { createId } from '@/lib/ids';
import { showToast } from '@/lib/toast';

import { useReplaceWorkflow } from './useReplaceWorkflow';

export function useLoadSample() {
  const replaceWorkflow = useReplaceWorkflow();

  return async (sample: Workflow) => {
    // A fresh id makes each load its own workflow instead of a copy of an earlier one.
    if (await replaceWorkflow({ ...sample, id: createId('wf') })) {
      showToast(`Loaded the sample "${sample.name}".`);
    }
  };
}
