import { Play, Square } from 'lucide-react';

import { buttonClassName } from '@/components/buttonClassName';
import { selectIsSimulating } from '@/store/simulationSlice';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import { useStartSimulation } from './useStartSimulation';

// Starts a run, and during one becomes the way back to editing.
export function SimulateButton() {
  const isSimulating = useWorkflowStore(selectIsSimulating);
  const stopSimulation = useWorkflowStore((state) => state.stopSimulation);
  const { blockedReason, startSimulation } = useStartSimulation();

  if (isSimulating) {
    return (
      <button type="button" onClick={stopSimulation} className={buttonClassName('secondary')}>
        <Square className="size-4" aria-hidden />
        Exit simulation
      </button>
    );
  }
  return (
    <button
      type="button"
      aria-disabled={blockedReason !== undefined}
      title={blockedReason}
      onClick={startSimulation}
      className={buttonClassName('secondary')}
    >
      <Play className="size-4" aria-hidden />
      Simulate
    </button>
  );
}
