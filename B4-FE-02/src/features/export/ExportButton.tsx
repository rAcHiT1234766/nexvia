import { FileDown } from 'lucide-react';
import { useState } from 'react';

import { buttonClassName } from '@/components/buttonClassName';
import { toSpec, type ToSpecResult } from '@/domain/spec/toSpec';
import { validateWorkflow } from '@/domain/validation/validateWorkflow';
import { useValidation } from '@/features/validation/validationContext';
import { formatCount } from '@/lib/formatCount';
import { showToast } from '@/lib/toast';
import { useWorkflowStore } from '@/store/useWorkflowStore';
import { toWorkflow } from '@/store/workflowMapping';

import { ExportDialog } from './ExportDialog';

const blockedMessage = (errorCount: number) =>
  `Fix the ${formatCount(errorCount, 'error')} in the Problems panel before exporting.`;

export function ExportButton() {
  const { errorCount } = useValidation();
  const [result, setResult] = useState<ToSpecResult | null>(null);
  const isBlocked = errorCount > 0;

  const handleClick = () => {
    const workflow = toWorkflow(useWorkflowStore.getState());
    // Checked again on click, since the shared result can be a moment behind the latest edit.
    const currentErrorCount = validateWorkflow(workflow).errorCount;
    if (currentErrorCount > 0) {
      showToast(blockedMessage(currentErrorCount));
      return;
    }
    setResult(toSpec(workflow, new Date().toISOString()));
  };

  // aria-disabled rather than disabled, so the button stays focusable and can explain itself.
  return (
    <>
      <button
        type="button"
        aria-disabled={isBlocked}
        title={isBlocked ? blockedMessage(errorCount) : undefined}
        onClick={handleClick}
        className={buttonClassName('primary')}
      >
        <FileDown className="size-4" aria-hidden />
        Export
      </button>
      {result && <ExportDialog result={result} onClose={() => setResult(null)} />}
    </>
  );
}
