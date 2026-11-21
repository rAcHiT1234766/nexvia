import { Check, CircleDot, Minus, X, type LucideIcon } from 'lucide-react';

import { Badge, type BadgeTone } from '@/components/Badge';
import { nodeStatusAt, type NodeRunStatus } from '@/domain/simulation/progress';
import { NODE_TAG_CLASS_NAME } from '@/features/canvas/nodeAppearance';
import { useWorkflowStore } from '@/store/useWorkflowStore';

const runStatusDisplay = {
  active: {
    label: 'Current step',
    icon: CircleDot,
    tone: 'accent',
    node: 'border-accent-500 ring-2 ring-accent-200 motion-safe:animate-simulation-pulse',
  },
  completed: {
    label: 'Completed',
    icon: Check,
    tone: 'success',
    node: 'border-success-500',
  },
  failed: {
    label: 'Failed',
    icon: X,
    tone: 'danger',
    node: 'border-danger-500 ring-2 ring-danger-200',
  },
  skipped: {
    label: 'Skipped',
    icon: Minus,
    tone: 'neutral',
    node: 'border-dashed border-neutral-300 opacity-60',
  },
} as const satisfies Record<
  NodeRunStatus,
  { label: string; icon: LucideIcon; tone: BadgeTone; node: string }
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
  const { label, icon, tone } = runStatusDisplay[status];
  return (
    <Badge size="sm" tone={tone} icon={icon} className={NODE_TAG_CLASS_NAME}>
      {label}
    </Badge>
  );
}
