import { clsx } from 'clsx';
import { Pause, Play, RotateCcw, StepBack, StepForward } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';

import { Button } from '@/components/Button';
import { IconButton } from '@/components/IconButton';
import type { SimulationRun } from '@/domain/simulation/types';
import { playbackSpeeds, type PlaybackSpeed } from '@/store/simulationSlice';
import { useWorkflowStore, type WorkflowStore } from '@/store/useWorkflowStore';

import { RunSummary } from './RunSummary';

const selectPlayback = (state: WorkflowStore) => ({
  cursor: state.cursor,
  isPlaying: state.isPlaying,
  speed: state.speed,
  setCursor: state.setCursor,
  setPlaying: state.setPlaying,
  setSpeed: state.setSpeed,
  stopSimulation: state.stopSimulation,
});

interface SpeedPickerProps {
  speed: PlaybackSpeed;
  onChange: (speed: PlaybackSpeed) => void;
}

function SpeedPicker({ speed, onChange }: SpeedPickerProps) {
  return (
    <div
      role="group"
      aria-label="Speed"
      className="flex rounded-md border border-neutral-200 p-0.5"
    >
      {playbackSpeeds.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === speed}
          onClick={() => onChange(option)}
          className={clsx(
            'rounded-sm px-1.5 py-0.5 text-xs font-medium tabular-nums',
            option === speed
              ? 'bg-neutral-800 text-white'
              : 'text-neutral-600 hover:bg-neutral-100',
          )}
        >
          {option}×
        </button>
      ))}
    </div>
  );
}

export function PlaybackControls({ run }: { run: SimulationRun }) {
  const { cursor, isPlaying, speed, setCursor, setPlaying, setSpeed, stopSimulation } =
    useWorkflowStore(useShallow(selectPlayback));
  const lastIndex = run.steps.length - 1;

  return (
    <div className="flex items-center gap-3 border-b border-neutral-200 px-2 py-1">
      <div role="group" aria-label="Playback" className="flex items-center">
        <IconButton
          label={isPlaying ? 'Pause' : 'Play'}
          icon={isPlaying ? Pause : Play}
          onClick={() => setPlaying(!isPlaying)}
        />
        <IconButton
          label="Step back"
          icon={StepBack}
          disabled={cursor === 0}
          onClick={() => setCursor(cursor - 1)}
        />
        <IconButton
          label="Step forward"
          icon={StepForward}
          disabled={cursor >= lastIndex}
          onClick={() => setCursor(cursor + 1)}
        />
        <IconButton
          label="Back to the first step"
          icon={RotateCcw}
          disabled={cursor === 0}
          onClick={() => setCursor(0)}
        />
      </div>
      <SpeedPicker speed={speed} onChange={setSpeed} />
      <span className="text-xs text-neutral-600 tabular-nums">
        Step {cursor + 1} of {run.steps.length}
      </span>
      <RunSummary run={run} />
      <Button onClick={stopSimulation} className="ml-auto">
        Exit simulation
      </Button>
    </div>
  );
}
