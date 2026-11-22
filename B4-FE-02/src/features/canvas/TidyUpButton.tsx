import { ControlButton } from '@xyflow/react';
import { WandSparkles } from 'lucide-react';

import { selectIsSimulating } from '@/store/simulationSlice';
import { useWorkflowStore, type WorkflowStore } from '@/store/useWorkflowStore';

import { useTidyUp } from './useTidyUp';

const selectCanTidyUp = (state: WorkflowStore) =>
  state.nodes.length > 1 && !selectIsSimulating(state);

// Labelled like React Flow's own control buttons next to it.
export function TidyUpButton() {
  const tidyUp = useTidyUp();
  const canTidyUp = useWorkflowStore(selectCanTidyUp);

  return (
    <ControlButton onClick={tidyUp} disabled={!canTidyUp} title="Tidy up" aria-label="Tidy up">
      <WandSparkles aria-hidden />
    </ControlButton>
  );
}
