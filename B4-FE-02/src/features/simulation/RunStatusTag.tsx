import { clsx } from 'clsx';
import { Check, CircleDot, Minus, X, type LucideIcon } from 'lucide-react';

import { nodeStatusAt, type NodeRunStatus } from '@/domain/simulation/progress';
import { useWorkflowStore } from '@/store/useWorkflowStore';

const runStatusDisplay = {
  active: {
    label: 'Current step',
    icon: CircleDot,
    tag: 'bg-accent-600 text-white',
    node: 'border-accent-500 ring-2 ring-accent-200 motion-safe:animate-simulation-pulse',
  },
  completed: {
    label: 'Completed',
    icon: Check,
    tag: 'bg-success-600 text-white',
    node: 'border-success-500',
  },
  failed: {
    label: 'Failed',
    icon: X,
    tag: 'bg-danger-600 text-white',
    node: 'border-danger-500 ring-2 ring-danger-200',
  },
  skipped: {
    label: 'Skipped',
    icon: Minus,
    tag: 'bg-neutral-200 text-neutral-700',
    node: 'border-dashed border-neutral-300 opacity-60',
  },
} as const satisfies Record<
  NodeRunStatus,
  { label: string; icon: LucideIcon; tag: string; node: string }
>;

// A primitive, so each node only re-renders when its own status changes.
export function useNodeRunStatus(nodeId: string): NodeRunStatus | undefined {
  return useWorkflowStore((state) =>
    state.run ? nodeStatusAt(state.run, state.cursor, nodeId) : undefined,
  );
}

export function runStatusClassName(status: NodeRunStatus): string {
  return runStatusDisplay[status].node;
}

// Sits on the node's top edge and names the status, so it doesn't rely on colour alone.
export function RunStatusTag({ status }: { status: NodeRunStatus }) {
  const { label, icon: Icon, tag } = runStatusDisplay[status];
  return (
    <span
      className={clsx(
        'absolute -top-2.5 right-3 inline-flex items-center gap-0.5 rounded-sm px-1.5 py-px text-2xs font-semibold',
        tag,
      )}
    >
      <Icon className="size-3" aria-hidden />
      {label}
    </span>
  );
}
