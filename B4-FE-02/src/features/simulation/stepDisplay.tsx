import { CircleCheck, CircleX } from 'lucide-react';

import type { SimulationStep } from '@/domain/simulation/types';
import { formatDuration } from '@/lib/formatDuration';

// Time on the simulated clock since the run started, such as "+2 days".
export function formatStepTime(startedAtMs: number): string {
  return startedAtMs === 0 ? 'Start' : `+${formatDuration(startedAtMs)}`;
}

const statusDisplay = {
  completed: { icon: CircleCheck, label: 'Completed', className: 'text-success-600' },
  failed: { icon: CircleX, label: 'Failed', className: 'text-danger-600' },
} as const;

interface StepStatusIconProps extends Pick<SimulationStep, 'status'> {
  // Lists only need the icon, with the label kept for screen readers.
  isLabelVisible?: boolean;
}

export function StepStatusIcon({ status, isLabelVisible = false }: StepStatusIconProps) {
  const { icon: Icon, label, className } = statusDisplay[status];
  return (
    <>
      <Icon className={`size-4 shrink-0 ${className}`} aria-hidden />
      <span className={isLabelVisible ? undefined : 'sr-only'}>{label}</span>
    </>
  );
}
