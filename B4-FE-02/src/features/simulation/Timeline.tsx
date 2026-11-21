import { clsx } from 'clsx';
import { useEffect, useRef, type Ref } from 'react';

import { Badge } from '@/components/Badge';
import { nodeDefinitions } from '@/domain/nodes/registry';
import type { SimulationRun, SimulationStep } from '@/domain/simulation/types';
import { NodeIcon } from '@/features/canvas/NodeIcon';
import { useWorkflowStore } from '@/store/useWorkflowStore';
import type { FlowNodeData } from '@/store/workflowMapping';

import { formatStepTime, StepStatusIcon } from './stepDisplay';
import { useNodeDataById } from './useNodeDataById';

interface TimelineStepProps {
  step: SimulationStep;
  data: FlowNodeData | undefined;
  isCurrent: boolean;
  isTimeShown: boolean;
  buttonRef: Ref<HTMLButtonElement> | undefined;
  onSelect: () => void;
}

function TimelineStep({
  step,
  data,
  isCurrent,
  isTimeShown,
  buttonRef,
  onSelect,
}: TimelineStepProps) {
  const branchLabel =
    data && step.branch ? nodeDefinitions[data.kind].outputLabels?.[step.branch] : undefined;

  return (
    <button
      type="button"
      ref={buttonRef}
      aria-current={isCurrent ? 'step' : undefined}
      onClick={onSelect}
      className={clsx(
        'flex w-full items-center gap-2 rounded-md px-2 py-1 text-left text-sm focus-visible:-outline-offset-2',
        isCurrent ? 'bg-accent-50 ring-1 ring-accent-300' : 'hover:bg-neutral-50',
      )}
    >
      <span className="w-6 shrink-0 text-right text-xs text-neutral-600 tabular-nums">
        {step.index + 1}
      </span>
      <StepStatusIcon status={step.status} />
      {data && <NodeIcon kind={data.kind} />}
      <span className="truncate font-medium text-neutral-900">{data?.name ?? step.nodeId}</span>
      {branchLabel && <Badge size="sm">{branchLabel}</Badge>}
      {isTimeShown && (
        <span className="ml-auto shrink-0 text-xs text-neutral-600 tabular-nums">
          {formatStepTime(step.startedAtMs)}
        </span>
      )}
    </button>
  );
}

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
      {run.steps.map((step) => (
        <li key={step.index}>
          <TimelineStep
            step={step}
            data={nodeDataById.get(step.nodeId)}
            isCurrent={step.index === cursor}
            // Steps at the same moment show it once, so the jumps on the clock stand out.
            isTimeShown={run.steps[step.index - 1]?.startedAtMs !== step.startedAtMs}
            buttonRef={step.index === cursor ? currentStepRef : undefined}
            onSelect={() => setCursor(step.index)}
          />
        </li>
      ))}
    </ol>
  );
}
