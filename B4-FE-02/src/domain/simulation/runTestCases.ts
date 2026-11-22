import type { Workflow } from '../types';

import { parseMockEvent } from './mockEvent';
import { simulateWorkflow } from './simulateWorkflow';
import type { RunEnd, TestCase } from './testCase';
import type { SimulationRun } from './types';

export type TestVerdict = 'passed' | 'failed' | 'unchecked';

export type TestCaseResult =
  | { testCase: TestCase; verdict: TestVerdict; actual: RunEnd; run: SimulationRun }
  // Saving checks the event, so this only happens if the saved data was edited by hand.
  | { testCase: TestCase; verdict: 'unreadable' };

const runEndOf = (run: SimulationRun): RunEnd => ({
  nodeId: run.steps.at(-1)?.nodeId ?? '',
  status: run.status,
});

function judge(expected: RunEnd | undefined, actual: RunEnd): TestVerdict {
  if (!expected) {
    return 'unchecked';
  }
  return expected.nodeId === actual.nodeId && expected.status === actual.status
    ? 'passed'
    : 'failed';
}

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
    const actual = runEndOf(run);
    return { testCase, verdict: judge(testCase.expected, actual), actual, run };
  });
}
