import { useId, useMemo, useState } from 'react';

import { Dialog } from '@/components/Dialog';
import type { Workflow } from '@/domain/types';
import { describeDiff } from '@/domain/versioning/describeDiff';
import { diffWorkflows } from '@/domain/versioning/diffWorkflows';
import type { WorkflowVersion } from '@/domain/versioning/version';
import { SelectField } from '@/features/inspector/fields/SelectField';
import { useWorkflowStore } from '@/store/useWorkflowStore';
import { toWorkflow } from '@/store/workflowMapping';

import { DiffSummary } from './DiffSummary';
import { JsonDiff } from './JsonDiff';

const DRAFT_ID = 'draft';

interface CompareDialogProps {
  versions: readonly WorkflowVersion[];
  initialFromId: string;
  onClose: () => void;
}

export function CompareDialog({ versions, initialFromId, onClose }: CompareDialogProps) {
  const [fromId, setFromId] = useState(initialFromId);
  const [toId, setToId] = useState(DRAFT_ID);
  // The canvas can't be edited while the dialog is open, so the draft is read once.
  const [draft] = useState(() => toWorkflow(useWorkflowStore.getState()));
  const headingId = useId();

  const options = [
    { value: DRAFT_ID, label: 'Current draft' },
    ...versions.toReversed().map(({ id, number, message }) => ({
      value: id,
      label: message ? `v${number}: ${message}` : `v${number}`,
    })),
  ];
  const workflowFor = (id: string): Workflow =>
    versions.find((version) => version.id === id)?.snapshot ?? draft;
  const before = workflowFor(fromId);
  const after = workflowFor(toId);
  const lines = useMemo(
    () => describeDiff(diffWorkflows(before, after), before, after),
    [before, after],
  );

  return (
    <Dialog title="Compare versions" onClose={onClose}>
      <div className="grid grid-cols-2 gap-3">
        <SelectField label="From" value={fromId} options={options} onChange={setFromId} />
        <SelectField label="To" value={toId} options={options} onChange={setToId} />
      </div>
      <section aria-labelledby={`${headingId}-changes`} className="space-y-2">
        <h3 id={`${headingId}-changes`} className="text-sm font-semibold text-slate-900">
          Changes
        </h3>
        <div className="max-h-[25vh] overflow-y-auto">
          <DiffSummary lines={lines} />
        </div>
      </section>
      <section aria-labelledby={`${headingId}-json`} className="space-y-2">
        <h3 id={`${headingId}-json`} className="text-sm font-semibold text-slate-900">
          Exported JSON
        </h3>
        <JsonDiff before={before} after={after} />
      </section>
    </Dialog>
  );
}
