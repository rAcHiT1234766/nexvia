import { Play, Square } from 'lucide-react';

import { Button } from '@/components/Button';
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
      <Button icon={Square} onClick={stopSimulation}>
        Exit simulation
      </Button>
    );
  }
  return (
    <Button icon={Play} blockedReason={blockedReason} onClick={startSimulation}>
      Simulate
    </Button>
  );
}
