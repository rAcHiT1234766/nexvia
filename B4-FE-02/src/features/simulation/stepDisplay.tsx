import { CircleCheck, CircleX } from 'lucide-react';

import type { SimulationStep } from '@/domain/simulation/types';
import { formatDuration } from '@/lib/formatDuration';

// Time on the simulated clock since the run started, such as "+2 days".
export function formatStepTime(startedAtMs: number): string {
  return startedAtMs === 0 ? 'Start' : `+${formatDuration(startedAtMs)}`;
}

const statusDisplay = {
  completed: { icon: CircleCheck, label: 'Completed', className: 'text-emerald-600' },
  failed: { icon: CircleX, label: 'Failed', className: 'text-red-600' },
} as const;

export function StepStatusIcon({ status }: Pick<SimulationStep, 'status'>) {
  const { icon: Icon, label, className } = statusDisplay[status];
  return (
    <>
      <Icon className={`size-4 shrink-0 ${className}`} aria-hidden />
      <span className="sr-only">{label}</span>
    </>
  );
}
