import { FileDown } from 'lucide-react';
import { useState } from 'react';

import { buttonClassName } from '@/components/buttonClassName';
import { toSpec, type ToSpecResult } from '@/domain/spec/toSpec';
import { validateWorkflow } from '@/domain/validation/validateWorkflow';
import { hasChangesSince } from '@/domain/versioning/version';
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
    const state = useWorkflowStore.getState();
    const workflow = toWorkflow(state);
    // Checked again on click, since the shared result can be a moment behind the latest edit.
    const currentErrorCount = validateWorkflow(workflow).errorCount;
    if (currentErrorCount > 0) {
      showToast(blockedMessage(currentErrorCount));
      return;
    }
    // A version number is only included when the file is exactly that version.
    const latest = state.versionsByWorkflowId[workflow.id]?.at(-1);
    const version = latest && !hasChangesSince(workflow, latest) ? latest.number : undefined;
    setResult(toSpec(workflow, new Date().toISOString(), version));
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
