import type { StateCreator } from 'zustand';

import { simulateWorkflow } from '@/domain/simulation/simulateWorkflow';
import type { SimulationRun } from '@/domain/simulation/types';

import type { WorkflowStore } from './useWorkflowStore';
import { toWorkflow } from './workflowMapping';

export const playbackSpeeds = [0.5, 1, 2, 4] as const;
export type PlaybackSpeed = (typeof playbackSpeeds)[number];

export interface SimulationSlice {
  // The full trace of the run on show. Editing is locked while there is one.
  run: SimulationRun | null;
  // The index of the step on show.
  cursor: number;
  isPlaying: boolean;
  speed: PlaybackSpeed;
  // The mock event as typed in the panel, or null to use the trigger's sample payload.
  mockEventDraft: string | null;
  startSimulation: (mockEvent: unknown) => void;
  // Jumping to a step pauses playback, so the step stays on show.
  setCursor: (index: number) => void;
  // Shows the first step a node ran in. Nodes the run skipped have none.
  showNodeStep: (nodeId: string) => void;
  // Moves playback on by a step, and pauses at the last one.
  advancePlayback: () => void;
  setPlaying: (isPlaying: boolean) => void;
  setSpeed: (speed: PlaybackSpeed) => void;
  setMockEventDraft: (draft: string | null) => void;
  stopSimulation: () => void;
}

export const stoppedSimulation = { run: null, cursor: 0, isPlaying: false } as const;

const lastIndexOf = (run: SimulationRun | null) => Math.max(0, (run?.steps.length ?? 0) - 1);

export const createSimulationSlice: StateCreator<
  WorkflowStore,
  [['zustand/persist', unknown]],
  [],
  SimulationSlice
> = (set, get) => ({
  ...stoppedSimulation,
  speed: 1,
  mockEventDraft: null,

  startSimulation: (mockEvent) => {
    const run = simulateWorkflow(toWorkflow(get()), mockEvent, Date.now());
    // Nodes can't be selected during a run, so nothing stays selected underneath it.
    get().selectNodes([]);
    set({ run, cursor: 0, isPlaying: run.steps.length > 1 });
  },

  setCursor: (index) =>
    set({ cursor: Math.min(Math.max(index, 0), lastIndexOf(get().run)), isPlaying: false }),

  showNodeStep: (nodeId) => {
    const index = get().run?.steps.findIndex((step) => step.nodeId === nodeId) ?? -1;
    if (index !== -1) {
      get().setCursor(index);
    }
  },

  advancePlayback: () => {
    const lastIndex = lastIndexOf(get().run);
    const cursor = Math.min(get().cursor + 1, lastIndex);
    set({ cursor, isPlaying: cursor < lastIndex });
  },

  // Playing from the last step replays the run from the start.
  setPlaying: (isPlaying) => {
    const isAtEnd = get().cursor >= lastIndexOf(get().run);
    set(isPlaying && isAtEnd ? { isPlaying, cursor: 0 } : { isPlaying });
  },

  setSpeed: (speed) => set({ speed }),

  setMockEventDraft: (mockEventDraft) => set({ mockEventDraft }),

  stopSimulation: () => set(stoppedSimulation),
});

export const selectIsSimulating = (state: WorkflowStore) => state.run !== null;

/** The event a run starts with: what was typed in the panel, or else the trigger's sample. */
export function selectMockEventText(state: WorkflowStore): string {
  if (state.mockEventDraft !== null) {
    return state.mockEventDraft;
  }
  const trigger = state.nodes.find((node) => node.data.kind === 'trigger')?.data;
  return trigger?.kind === 'trigger' ? trigger.config.samplePayload : '';
}
