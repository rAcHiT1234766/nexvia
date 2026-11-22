import { CircleAlert, CircleCheck, CircleDashed, CircleX, type LucideIcon } from 'lucide-react';

import { Button } from '@/components/Button';
import type { TestCaseResult } from '@/domain/simulation/runTestCases';
import type { RunEnd } from '@/domain/simulation/testCase';
import type { SimulationStatus } from '@/domain/simulation/types';
import { useNodeDataById } from '@/features/simulation/useNodeDataById';
import { useWorkflowStore } from '@/store/useWorkflowStore';

const verdictIcons = {
  passed: { icon: CircleCheck, className: 'text-success-700' },
  failed: { icon: CircleX, className: 'text-danger-700' },
  unchecked: { icon: CircleDashed, className: 'text-neutral-500' },
  unreadable: { icon: CircleAlert, className: 'text-danger-700' },
} as const satisfies Record<TestCaseResult['verdict'], { icon: LucideIcon; className: string }>;

const endDescriptions = {
  completed: (name: string) => `completed at ${name}`,
  failed: (name: string) => `failed at ${name}`,
  step_limit_reached: () => 'stopped at the step limit',
} as const satisfies Record<SimulationStatus, (name: string) => string>;

function describeResult(result: TestCaseResult, describeEnd: (end: RunEnd) => string): string {
  switch (result.verdict) {
    case 'passed':
      return `Passed: the run ${describeEnd(result.actual)}.`;
    case 'failed':
      return `Failed: the run ${describeEnd(result.actual)}, but it should have ${describeEnd(result.expected)}.`;
    case 'unchecked':
      return `No expected result yet: the run ${describeEnd(result.actual)}.`;
    case 'unreadable':
      return "Its saved event isn't valid JSON, so it can't be run.";
  }
}

export function TestResult({ result }: { result: TestCaseResult }) {
  const nodeDataById = useNodeDataById();
  const expectResult = useWorkflowStore((state) => state.expectResult);
  const describeEnd = ({ nodeId, status }: RunEnd) =>
    endDescriptions[status](nodeDataById.get(nodeId)?.name ?? nodeId);
  const { icon: Icon, className } = verdictIcons[result.verdict];

  return (
    <div className="flex gap-1.5 text-xs text-neutral-600">
      <Icon className={`mt-px size-3.5 shrink-0 ${className}`} aria-hidden />
      <div className="min-w-0">
        <p>{describeResult(result, describeEnd)}</p>
        {(result.verdict === 'failed' || result.verdict === 'unchecked') && (
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Expect this result for ${result.testCase.name}`}
            onClick={() => expectResult(result.testCase.id, result.actual)}
            className="-ml-2"
          >
            Expect this result
          </Button>
        )}
      </div>
    </div>
  );
}
