import { CircleX } from 'lucide-react';

import { nodeDefinitions } from '@/domain/nodes/registry';
import type { SimulationStep } from '@/domain/simulation/types';
import type { NodeKind } from '@/domain/types';

interface StepOutcomeProps {
  step: SimulationStep;
  kind: NodeKind | undefined;
}

// What happened in the step: why a condition took its branch, or why the step failed.
export function StepOutcome({ step, kind }: StepOutcomeProps) {
  const branchLabel =
    kind && step.branch ? nodeDefinitions[kind].outputLabels?.[step.branch] : undefined;

  return (
    <>
      {step.error && (
        <p className="flex items-start gap-1.5 rounded-md border border-danger-200 bg-danger-50 p-2.5 text-sm text-danger-800">
          <CircleX className="mt-0.5 size-4 shrink-0" aria-hidden />
          {step.error}
        </p>
      )}
      {step.explanation && (
        <section className="rounded-md border border-neutral-200 bg-neutral-50 p-2.5">
          <h3 className="text-xs font-semibold text-neutral-700">
            {branchLabel ? `Took the ${branchLabel} branch` : 'Why'}
          </h3>
          <p className="mt-1 font-mono text-xs break-words whitespace-pre-line text-neutral-800">
            {step.explanation}
          </p>
        </section>
      )}
    </>
  );
}
