import { Plus, Trash2 } from 'lucide-react';

import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Dialog } from '@/components/Dialog';
import { IconButton } from '@/components/IconButton';
import { formatCount } from '@/lib/formatCount';

import { useWorkflowActions } from './useWorkflowActions';
import { useWorkflowList, type WorkflowSummary } from './useWorkflowList';

interface WorkflowRowProps {
  workflow: WorkflowSummary;
  onOpen: () => void;
  onDelete: () => void;
}

function WorkflowRow({
  workflow: { name, stepCount, isOpen },
  onOpen,
  onDelete,
}: WorkflowRowProps) {
  return (
    <li aria-current={isOpen || undefined} className="flex items-center gap-3 px-3 py-2.5">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-neutral-900">{name}</p>
        <p className="text-xs text-neutral-500">{formatCount(stepCount, 'step')}</p>
      </div>
      {isOpen ? (
        <Badge tone="accent">Open now</Badge>
      ) : (
        <Button size="sm" aria-label={`Open ${name}`} onClick={onOpen}>
          Open
        </Button>
      )}
      <IconButton
        icon={Trash2}
        label={`Delete ${name}`}
        tone="danger"
        size="sm"
        onClick={onDelete}
      />
    </li>
  );
}

export function WorkflowsDialog({ onClose }: { onClose: () => void }) {
  const workflows = useWorkflowList();
  const { listRef, handleCreate, handleOpen, handleDelete } = useWorkflowActions(onClose);

  return (
    <Dialog
      title="Workflows"
      description="Each workflow keeps its own versions and test cases, saved in this browser."
      size="small"
      onClose={onClose}
      actions={
        <Button variant="primary" icon={Plus} onClick={handleCreate}>
          New workflow
        </Button>
      }
    >
      <ul
        ref={listRef}
        tabIndex={-1}
        aria-label="Workflows"
        className="max-h-[50vh] divide-y divide-neutral-200 overflow-auto rounded-lg border border-neutral-200"
      >
        {workflows.map((workflow) => (
          <WorkflowRow
            key={workflow.id}
            workflow={workflow}
            onOpen={() => handleOpen(workflow.id)}
            onDelete={() => void handleDelete(workflow)}
          />
        ))}
      </ul>
    </Dialog>
  );
}
