import { useId, useMemo, useState } from 'react';

import { buttonClassName } from '@/components/buttonClassName';
import { Dialog } from '@/components/Dialog';
import type { Workflow } from '@/domain/types';
import { describeDiff } from '@/domain/versioning/describeDiff';
import { diffWorkflows } from '@/domain/versioning/diffWorkflows';
import type { WorkflowVersion } from '@/domain/versioning/version';
import { SelectField } from '@/features/inspector/fields/SelectField';
import { useWorkflowStore } from '@/store/useWorkflowStore';
import { toWorkflow } from '@/store/workflowMapping';

import { useCanvasComparison } from './canvasComparisonContext';
import { DiffSummary } from './DiffSummary';
import { JsonDiff } from './JsonDiff';

const DRAFT_ID = 'draft';

interface CompareDialogProps {
  versions: readonly WorkflowVersion[];
  initialFromId: string;
  onClose: () => void;
}

function ComparisonDetails({ before, after }: { before: Workflow; after: Workflow }) {
  const headingId = useId();
  const lines = useMemo(
    () => describeDiff(diffWorkflows(before, after), before, after),
    [before, after],
  );

  return (
    <>
      <section aria-labelledby={`${headingId}-changes`} className="space-y-2">
        <h3 id={`${headingId}-changes`} className="text-sm font-semibold text-neutral-900">
          Changes
        </h3>
        <div className="max-h-[25vh] overflow-y-auto">
          <DiffSummary lines={lines} />
        </div>
      </section>
      <section aria-labelledby={`${headingId}-json`} className="space-y-2">
        <h3 id={`${headingId}-json`} className="text-sm font-semibold text-neutral-900">
          Exported JSON
        </h3>
        <JsonDiff before={before} after={after} />
      </section>
    </>
  );
}

export function CompareDialog({ versions, initialFromId, onClose }: CompareDialogProps) {
  const [fromId, setFromId] = useState(initialFromId);
  const [toId, setToId] = useState(DRAFT_ID);
  // The canvas can't be edited while the dialog is open, so the draft is read once.
  const [draft] = useState(() => toWorkflow(useWorkflowStore.getState()));
  const { show: showOnCanvas } = useCanvasComparison();

  const options = [
    { value: DRAFT_ID, label: 'Current draft' },
    ...versions.toReversed().map(({ id, number, message }) => ({
      value: id,
      label: message ? `v${number}: ${message}` : `v${number}`,
    })),
  ];
  const workflowFor = (id: string): Workflow =>
    versions.find((version) => version.id === id)?.snapshot ?? draft;

  // The canvas shows the draft, so it can only highlight changes from a version to the draft.
  const canShowOnCanvas = toId === DRAFT_ID && fromId !== DRAFT_ID;
  const handleShowOnCanvas = () => {
    showOnCanvas(fromId);
    onClose();
  };

  return (
    <Dialog
      title="Compare versions"
      onClose={onClose}
      actions={
        canShowOnCanvas && (
          <button
            type="button"
            onClick={handleShowOnCanvas}
            className={buttonClassName('secondary')}
          >
            Show on canvas
          </button>
        )
      }
    >
      <div className="grid grid-cols-2 gap-3">
        <SelectField label="From" value={fromId} options={options} onChange={setFromId} />
        <SelectField label="To" value={toId} options={options} onChange={setToId} />
      </div>
      <ComparisonDetails before={workflowFor(fromId)} after={workflowFor(toId)} />
    </Dialog>
  );
}
