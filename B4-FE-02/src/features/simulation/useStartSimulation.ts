import { useCanvasComparison } from '@/features/history/canvasComparisonContext';
import { useErrorGate } from '@/features/validation/useErrorGate';
import { showToast } from '@/lib/toast';
import { selectMockEventText } from '@/store/simulationSlice';
import { useLayoutStore } from '@/store/useLayoutStore';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import { parseMockEvent } from '@/domain/simulation/mockEvent';

// Shared by the top bar and the Simulation tab, so both check the same things before a run.
export function useStartSimulation() {
  const { blockedReason, getValidWorkflow } = useErrorGate('simulating');
  const { hide: hideComparison } = useCanvasComparison();
  const showTab = useLayoutStore((state) => state.showTab);

  const startSimulation = () => {
    if (!getValidWorkflow()) {
      return;
    }
    showTab('simulation');
    const state = useWorkflowStore.getState();
    const event = parseMockEvent(selectMockEventText(state));
    if (!event.ok) {
      showToast("The mock event isn't valid JSON. Fix it in the Simulation tab.");
      return;
    }
    // Highlighted changes would mix with the run's progress on the canvas.
    hideComparison();
    state.startSimulation(event.value);
  };

  return { blockedReason, startSimulation };
}
