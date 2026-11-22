import { Button } from '@/components/Button';
import type { Coverage } from '@/domain/simulation/measureCoverage';
import type { TestCaseResult } from '@/domain/simulation/runTestCases';
import { useValidation } from '@/features/validation/validationContext';

import { useTestSuite } from './testSuiteContext';

const verdictLabels = {
  passed: 'passed',
  failed: 'failed',
  unchecked: 'without an expected result',
  unreadable: "can't run",
} as const satisfies Record<TestCaseResult['verdict'], string>;

// "2 passed, 1 failed", leaving out verdicts no test case has.
function describeVerdicts(results: readonly TestCaseResult[]): string {
  return Object.entries(verdictLabels)
    .map(
      ([verdict, label]) =>
        [results.filter((result) => result.verdict === verdict).length, label] as const,
    )
    .filter(([count]) => count > 0)
    .map(([count, label]) => `${count} ${label}`)
    .join(', ');
}

function describeCoverage({ pathCount, stepCount, untestedEdgeIds, untestedNodeIds }: Coverage) {
  const steps = `reach ${stepCount - untestedNodeIds.length} of ${stepCount} steps`;
  return pathCount === 0
    ? `Tests ${steps}.`
    : `Tests cover ${pathCount - untestedEdgeIds.length} of ${pathCount} paths and ${steps}.`;
}

export function TestSuiteSummary() {
  const { errorCount } = useValidation();
  const { outcome, untested, showUntested } = useTestSuite();

  if (errorCount > 0) {
    return <p className="text-xs text-neutral-500">Fix the errors to run the test cases.</p>;
  }
  if (!outcome) {
    return null;
  }
  const { untestedEdgeIds, untestedNodeIds } = outcome.coverage;
  const hasUntestedParts = untestedEdgeIds.length + untestedNodeIds.length > 0;

  return (
    <div className="text-xs text-neutral-600">
      <p>{describeVerdicts(outcome.results)}</p>
      <p>{describeCoverage(outcome.coverage)}</p>
      {hasUntestedParts && (
        <Button variant="ghost" size="sm" onClick={() => showUntested(!untested)} className="-ml-2">
          {untested ? 'Hide untested paths' : 'Show untested paths'}
        </Button>
      )}
    </div>
  );
}
