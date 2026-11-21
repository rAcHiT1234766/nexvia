import { CircleAlert, CircleCheck, CircleX, type LucideIcon } from 'lucide-react';

import { MAX_STEPS } from '@/domain/simulation/simulateWorkflow';
import type { SimulationRun, SimulationStatus } from '@/domain/simulation/types';
import { formatCount } from '@/lib/formatCount';
import { formatDuration } from '@/lib/formatDuration';

import { useNodeDataById } from './useNodeDataById';

const statusDisplay = {
  completed: { icon: CircleCheck, className: 'text-success-700' },
  failed: { icon: CircleX, className: 'text-danger-700' },
  step_limit_reached: { icon: CircleAlert, className: 'text-warning-800' },
} as const satisfies Record<SimulationStatus, { icon: LucideIcon; className: string }>;

function describeRun({ status, steps, totalSimulatedMs }: SimulationRun, lastName: string) {
  switch (status) {
    case 'completed':
      return `Completed in ${formatCount(steps.length, 'step')}, taking ${formatDuration(totalSimulatedMs)} of simulated time`;
    case 'failed':
      return `Failed at ${lastName}`;
    case 'step_limit_reached':
      return `Stopped after ${MAX_STEPS} steps. Check the workflow for a loop.`;
  }
}

export function RunSummary({ run }: { run: SimulationRun }) {
  const nodeDataById = useNodeDataById();
  const lastNodeId = run.steps.at(-1)?.nodeId ?? '';
  const { icon: Icon, className } = statusDisplay[run.status];

  return (
    <p className={`flex min-w-0 items-center gap-1.5 text-xs font-medium ${className}`}>
      <Icon className="size-4 shrink-0" aria-hidden />
      <span className="truncate">
        {describeRun(run, nodeDataById.get(lastNodeId)?.name ?? lastNodeId)}
      </span>
    </p>
  );
}
