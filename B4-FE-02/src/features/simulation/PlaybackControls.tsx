import { clsx } from 'clsx';
import { Pause, Play, RotateCcw, StepBack, StepForward, type LucideIcon } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';

import { buttonClassName } from '@/components/buttonClassName';
import type { SimulationRun } from '@/domain/simulation/types';
import { playbackSpeeds } from '@/store/simulationSlice';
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

interface IconButtonProps {
  label: string;
  icon: LucideIcon;
  isDisabled?: boolean;
  onClick: () => void;
}

function IconButton({ label, icon: Icon, isDisabled = false, onClick }: IconButtonProps) {
  return (
    <button
      type="button"
      title={label}
      disabled={isDisabled}
      onClick={onClick}
      className="inline-flex size-8 items-center justify-center rounded-md text-neutral-700 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-accent-500 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
    >
      <Icon className="size-4" aria-hidden />
      <span className="sr-only">{label}</span>
    </button>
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
          isDisabled={cursor === 0}
          onClick={() => setCursor(cursor - 1)}
        />
        <IconButton
          label="Step forward"
          icon={StepForward}
          isDisabled={cursor >= lastIndex}
          onClick={() => setCursor(cursor + 1)}
        />
        <IconButton
          label="Back to the first step"
          icon={RotateCcw}
          isDisabled={cursor === 0}
          onClick={() => setCursor(0)}
        />
      </div>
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
            onClick={() => setSpeed(option)}
            className={clsx(
              'rounded-sm px-1.5 py-0.5 text-xs font-medium tabular-nums focus-visible:outline-2 focus-visible:outline-accent-500',
              option === speed
                ? 'bg-neutral-800 text-white'
                : 'text-neutral-600 hover:bg-neutral-100',
            )}
          >
            {option}×
          </button>
        ))}
      </div>
      <span className="text-xs text-neutral-600 tabular-nums">
        Step {cursor + 1} of {run.steps.length}
      </span>
      <RunSummary run={run} />
      <button
        type="button"
        onClick={stopSimulation}
        className={clsx('ml-auto shrink-0', buttonClassName('secondary'))}
      >
        Exit simulation
      </button>
    </div>
  );
}
