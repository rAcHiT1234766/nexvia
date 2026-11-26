import { useEffect } from 'react';

import { useWorkflowStore } from '@/store/useWorkflowStore';

// How long each step stays on show at 1× speed.
const STEP_INTERVAL_MS = 800;

// Moves the replay on while it's playing. It belongs somewhere that stays on screen, so the run
// keeps playing whichever tab is open.
export function useSimulationPlayer() {
  const isPlaying = useWorkflowStore((state) => state.isPlaying);
  const speed = useWorkflowStore((state) => state.speed);
  const advancePlayback = useWorkflowStore((state) => state.advancePlayback);

  useEffect(() => {
    if (!isPlaying) {
      return;
    }
    const timer = setInterval(advancePlayback, STEP_INTERVAL_MS / speed);
    return () => clearInterval(timer);
  }, [isPlaying, speed, advancePlayback]);
}
