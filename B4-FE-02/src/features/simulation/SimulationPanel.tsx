import { useWorkflowStore } from '@/store/useWorkflowStore';

import { MockEventEditor } from './MockEventEditor';
import { PlaybackControls } from './PlaybackControls';
import { Timeline } from './Timeline';

// Before a run the tab holds the mock event; during one, the controls and the list of steps.
export function SimulationPanel() {
  const run = useWorkflowStore((state) => state.run);

  if (!run) {
    return <MockEventEditor />;
  }
  return (
    <div className="flex h-full flex-col">
      <PlaybackControls run={run} />
      <Timeline run={run} />
    </div>
  );
}
