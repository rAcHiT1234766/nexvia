import { clsx } from 'clsx';
import { useEffect, useRef } from 'react';

import { nodeDefinitions } from '@/domain/nodes/registry';
import type { SimulationRun } from '@/domain/simulation/types';
import { NodeIcon } from '@/features/canvas/NodeIcon';
import { useWorkflowStore } from '@/store/useWorkflowStore';

import { formatStepTime, StepStatusIcon } from './stepDisplay';
import { useNodeDataById } from './useNodeDataById';

export function Timeline({ run }: { run: SimulationRun }) {
  const cursor = useWorkflowStore((state) => state.cursor);
  const setCursor = useWorkflowStore((state) => state.setCursor);
  const nodeDataById = useNodeDataById();
  const currentStepRef = useRef<HTMLButtonElement>(null);

  // Keeps the step on show in view while the run plays.
  useEffect(() => {
    currentStepRef.current?.scrollIntoView({ block: 'nearest' });
  }, [cursor]);

  return (
    <ol aria-label="Steps" className="min-h-0 flex-1 overflow-y-auto p-1">
      {run.steps.map((step) => {
        const data = nodeDataById.get(step.nodeId);
        const isCurrent = step.index === cursor;
        const branchLabel =
          data && step.branch ? nodeDefinitions[data.kind].outputLabels?.[step.branch] : undefined;
        return (
          <li key={step.index}>
            <button
              type="button"
              ref={isCurrent ? currentStepRef : undefined}
              aria-current={isCurrent ? 'step' : undefined}
              onClick={() => setCursor(step.index)}
              className={clsx(
                'flex w-full items-center gap-2 rounded-md px-2 py-1 text-left text-sm focus-visible:outline-2 focus-visible:outline-accent-500',
                isCurrent ? 'bg-accent-50 ring-1 ring-accent-300' : 'hover:bg-neutral-50',
              )}
            >
              <span className="w-6 shrink-0 text-right text-xs text-neutral-500 tabular-nums">
                {step.index + 1}
              </span>
              <StepStatusIcon status={step.status} />
              {data && <NodeIcon kind={data.kind} />}
              <span className="truncate font-medium text-neutral-900">
                {data?.name ?? step.nodeId}
              </span>
              {branchLabel && (
                <span className="shrink-0 rounded-sm bg-neutral-100 px-1.5 text-xs font-medium text-neutral-700">
                  {branchLabel}
                </span>
              )}
              <span className="ml-auto shrink-0 text-xs text-neutral-500 tabular-nums">
                {formatStepTime(step.startedAtMs)}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
