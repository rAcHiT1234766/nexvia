import { validateWorkflow } from '@/domain/validation/validateWorkflow';
import { formatCount } from '@/lib/formatCount';
import { showToast } from '@/lib/toast';
import { useWorkflowStore } from '@/store/useWorkflowStore';
import { toWorkflow } from '@/store/workflowMapping';

import { useValidation } from './validationContext';

const blockedMessage = (errorCount: number, purpose: string) =>
  `Fix the ${formatCount(errorCount, 'error')} in the Problems panel before ${purpose}.`;

// For actions that need a workflow without errors. `purpose` finishes the sentence "Fix the
// errors before …", such as "exporting".
export function useErrorGate(purpose: string) {
  const { errorCount } = useValidation();

  // Checked again on click, since the shared result can be a moment behind the latest edit.
  const getValidWorkflow = () => {
    const workflow = toWorkflow(useWorkflowStore.getState());
    const currentErrorCount = validateWorkflow(workflow).errorCount;
    if (currentErrorCount > 0) {
      showToast(blockedMessage(currentErrorCount, purpose));
      return null;
    }
    return workflow;
  };

  return {
    blockedReason: errorCount > 0 ? blockedMessage(errorCount, purpose) : undefined,
    getValidWorkflow,
  };
}
