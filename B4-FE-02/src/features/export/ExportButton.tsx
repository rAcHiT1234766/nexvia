import { FileDown } from 'lucide-react';
import { useState } from 'react';

import { buttonClassName } from '@/components/buttonClassName';
import { toSpec, type ToSpecResult } from '@/domain/spec/toSpec';
import { hasChangesSince } from '@/domain/versioning/version';
import { useErrorGate } from '@/features/validation/useErrorGate';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import { ExportDialog } from './ExportDialog';

export function ExportButton() {
  const { blockedReason, getValidWorkflow } = useErrorGate('exporting');
  const [result, setResult] = useState<ToSpecResult | null>(null);

  const handleClick = () => {
    const workflow = getValidWorkflow();
    if (!workflow) {
      return;
    }
    // A version number is only included when the file is exactly that version.
    const latest = useWorkflowStore.getState().versionsByWorkflowId[workflow.id]?.at(-1);
    const version = latest && !hasChangesSince(workflow, latest) ? latest.number : undefined;
    setResult(toSpec(workflow, new Date().toISOString(), version));
  };

  // aria-disabled rather than disabled, so the button stays focusable and can explain itself.
  return (
    <>
      <button
        type="button"
        aria-disabled={blockedReason !== undefined}
        title={blockedReason}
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
