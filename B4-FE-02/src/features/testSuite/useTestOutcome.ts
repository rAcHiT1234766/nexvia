import { useEffect, useState } from 'react';

import { measureCoverage } from '@/domain/simulation/measureCoverage';
import { runTestCases } from '@/domain/simulation/runTestCases';
import type { TestCase } from '@/domain/simulation/testCase';
import type { Workflow } from '@/domain/types';
import { useValidation } from '@/features/validation/validationContext';
import { useWorkflowStore } from '@/store/useWorkflowStore';
import { toWorkflow } from '@/store/workflowMapping';

import type { TestOutcome } from './testSuiteContext';

// One shared empty list, so the selector returns the same value until test cases are saved.
const NO_TEST_CASES: TestCase[] = [];

function runTests(workflow: Workflow, testCases: readonly TestCase[]): TestOutcome {
  const results = runTestCases(workflow, testCases, Date.now());
  const runs = results.flatMap((result) => (result.verdict === 'unreadable' ? [] : result.run));
  return { results, coverage: measureCoverage(workflow, runs) };
}

export function useTestOutcome(): TestOutcome | undefined {
  const validation = useValidation();
  const testCases = useWorkflowStore(
    (state) => state.testCasesByWorkflowId[state.meta.id] ?? NO_TEST_CASES,
  );
  const [outcome, setOutcome] = useState<TestOutcome>();

  // Validation reruns once a burst of edits settles, so its new result is the signal to rerun
  // the tests on the workflow it checked. They run just after, so the problems show first.
  useEffect(() => {
    const canRun = validation.errorCount === 0 && testCases.length > 0;
    const workflow = canRun ? toWorkflow(useWorkflowStore.getState()) : undefined;
    const timer = setTimeout(() => setOutcome(workflow && runTests(workflow, testCases)));
    return () => clearTimeout(timer);
  }, [validation, testCases]);

  return outcome;
}
