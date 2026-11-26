import type { Workflow } from '../types';

import { parseMockEvent } from './mockEvent';
import { simulateWorkflow } from './simulateWorkflow';
import type { RunEnd, TestCase } from './testCase';
import type { SimulationRun } from './types';

interface CompletedTestRun {
  testCase: TestCase;
  actual: RunEnd;
  run: SimulationRun;
}

export type TestCaseResult =
  | (CompletedTestRun & { verdict: 'passed' | 'unchecked' })
  | (CompletedTestRun & { verdict: 'failed'; expected: RunEnd })
  // Saving checks the event, so this only happens if the saved data was edited by hand.
  | { testCase: TestCase; verdict: 'unreadable' };

const runEndOf = (run: SimulationRun): RunEnd => ({
  nodeId: run.steps.at(-1)?.nodeId ?? '',
  status: run.status,
});

const isSameEnd = (first: RunEnd, second: RunEnd) =>
  first.nodeId === second.nodeId && first.status === second.status;

/**
 * Runs each test case's event through the workflow and compares where the run ended, and how,
 * with the result the test case expects. Test cases without an expected result are unchecked.
 */
export function runTestCases(
  workflow: Workflow,
  testCases: readonly TestCase[],
  startTime: number,
): TestCaseResult[] {
  return testCases.map((testCase) => {
    const event = parseMockEvent(testCase.event);
    if (!event.ok) {
      return { testCase, verdict: 'unreadable' };
    }
    const run = simulateWorkflow(workflow, event.value, startTime);
    const testRun = { testCase, actual: runEndOf(run), run };
    const { expected } = testCase;
    if (!expected) {
      return { ...testRun, verdict: 'unchecked' };
    }
    return isSameEnd(expected, testRun.actual)
      ? { ...testRun, verdict: 'passed' }
      : { ...testRun, verdict: 'failed', expected };
  });
}
