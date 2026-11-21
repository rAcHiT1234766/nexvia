import type { Workflow } from '@/domain/types';
import { createId } from '@/lib/ids';

import { useReplaceWorkflow } from './useReplaceWorkflow';

export function useLoadSample() {
  const replaceWorkflow = useReplaceWorkflow();

  // A fresh id makes each load its own workflow instead of a copy of an earlier one.
  return (sample: Workflow) => void replaceWorkflow({ ...sample, id: createId('wf') });
}
